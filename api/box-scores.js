import { games } from "../src/data/games.js";
import { getFirebaseAdmin } from "../server/firebaseAdmin.js";
import { authenticatedUser, isAdminIdentity } from "../server/adminAuth.js";
import { boxScoreEnabled, canSubmit, cleanAssignment, cleanBoxScore, gameStamp, normalizeEmail,
  policyError, publicBoxScore, validGame, validId } from "../server/boxScorePolicy.js";

const seeds = new Map(games.map(g => [String(g.id), g]));
const fail = (status, message) => { throw policyError(message, status); };
const ref = (db, collection, id) => db.collection(collection).doc(id);
const recordId = (gameId, side) => gameId + "-" + side;
const revision = value => Number.isSafeInteger(value) && value > 0 ? value : 0;
function parseBody(req) {
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (!body || typeof body !== "object" || Array.isArray(body) || JSON.stringify(body).length > 24000) fail(400,"Invalid request.");
    return body;
  } catch (e) { if (e.status) throw e; fail(400,"Invalid request."); }
}
function mergeGame(id, docs) {
  const [game, score, status] = docs.map(d => d.data() || {});
  const seed = seeds.get(id);
  if (!seed && !docs[0].exists) fail(404,"Game not found.");
  // Never trust client-supplied team names or score values. Scores documents only override score fields.
  const combined = { ...seed, ...game, id };
  for (const k of ["score1","score2"]) if (Object.hasOwn(score,k)) combined[k] = score[k];
  if (status.status) combined.status = status.status;
  if (!validGame(combined)) fail(404,"Box scores are unavailable for this game.");
  return combined;
}
async function getGame(tx, db, id) {
  if (!validId(id)) fail(400,"Invalid game identifier.");
  return mergeGame(id, await tx.getAll(...["games","scores","gameStatus"].map(c => ref(db,c,id))));
}
function getSide(side) {
  if (![0,1].includes(side)) fail(400,"Choose a team.");
  return side;
}
function grantView(data, uid) {
  if (!data) return null;
  return { uid, email:data.email, school:data.school, divisions:data.divisions, role:data.role, active:data.active===true };
}
function requestView(data, id) {
  const { email: _email, actorUid: _actorUid, reviewedBy: _reviewedBy, ...view } = data;
  return { id, ...view, submittedAt:data.submittedAt?.toDate?.().toISOString?.() || null,
    reviewedAt:data.reviewedAt?.toDate?.().toISOString?.() || null };
}
function isAdmin(identity) { return Boolean(identity && isAdminIdentity(identity)); }
async function staffIdentity(req, auth) {
  try { return await authenticatedUser(req,auth); }
  catch { fail(403,"Sign in with an authorized account."); }
}
function needAdmin(identity) { if (!isAdmin(identity)) fail(403,"Administrator access required."); }
function needEnabled() { if (!boxScoreEnabled()) fail(503,"School staff submissions are not enabled."); }
function audit(tx, db, FieldValue, type, actorUid, data) {
  tx.create(db.collection("boxScoreAudit").doc(), { action:type, actorUid, ...data, at:FieldValue.serverTimestamp() });
}
async function adminAction(body, identity, { auth, db, FieldValue }) {
  needAdmin(identity);
  const actorUid = identity.user.uid;
  if (body.action === "grant") {
    needEnabled();
    const email = normalizeEmail(body.email);
    if (!email || body.verifiedSchoolStaff !== true) fail(400,"Confirm the staff member and their school email.");
    const assignment = cleanAssignment(body);
    // Verify the account, rather than assigning access to an unverified email or user-entered identity.
    let schoolUser;
    try { schoolUser = await auth.getUserByEmail(email); }
    catch { fail(404,"No account found. Ask the staff member to verify their school email first."); }
    if (!schoolUser.emailVerified || schoolUser.disabled || normalizeEmail(schoolUser.email)!==email)
      fail(400,"School email must be verified and account active.");
    if (schoolUser.uid===actorUid || isAdminIdentity({decoded:schoolUser.customClaims || {},user:schoolUser}))
      fail(400,"Assign a separate school staff account, not an administrator.");
    const grantRef = ref(db,"boxScoreStaff",schoolUser.uid);
    await db.runTransaction(async tx=>{
      const previous = (await tx.get(grantRef)).data();
      const next = { ...assignment, email, active:true, updatedBy:actorUid, updatedAt:FieldValue.serverTimestamp() };
      tx.set(grantRef,next);
      audit(tx,db,FieldValue,"grant",actorUid,{ targetUid:schoolUser.uid, previous:previous ? grantView(previous,schoolUser.uid):null, grant:grantView(next,schoolUser.uid) });
    });
    return { ok:true };
  }
  if (body.action === "revoke") {
    if (!validId(body.uid)) fail(400,"Invalid staff identifier.");
    await db.runTransaction(async tx=>{
      const grantRef=ref(db,"boxScoreStaff",body.uid);
      const existing=(await tx.get(grantRef)).data();
      if (!existing?.active) fail(404,"Active assignment not found.");
      tx.update(grantRef,{active:false,updatedBy:actorUid,updatedAt:FieldValue.serverTimestamp()});
      audit(tx,db,FieldValue,"revoke",actorUid,{targetUid:body.uid,previous:grantView(existing,body.uid)});
    });
    return { ok:true };
  }
  if (!["approve","dismiss","unpublish"].includes(body.action)) fail(400,"Invalid review action.");
  if (!validId(body.gameId)) fail(400,"Invalid game identifier.");
  const side=getSide(body.side); const id=recordId(body.gameId,side);
  const pending=ref(db,"boxScoreReview",id), published=ref(db,"boxScores",id);
  await db.runTransaction(async tx=>{
    const request=(await tx.get(pending)).data();
    const old=(await tx.get(published)).data();
    if (body.action==="unpublish") {
      if (!old || old.status!=="approved") fail(404,"Published box score not found.");
      if (body.revision!==old.revision) fail(409,"The published box score changed. Refresh.");
      tx.update(published,{ status:"unpublished", reviewedAt:FieldValue.serverTimestamp(), reviewedBy:actorUid });
      audit(tx,db,FieldValue,"unpublish",actorUid,{gameId:body.gameId,side,revision:old.revision});
      return;
    }
    if (!request || request.status!=="pending") fail(404,"Pending submission not found.");
    if (body.revision!==request.revision) fail(409,"The submission changed. Refresh.");
    if (body.action==="approve") {
      needEnabled();
      const game=await getGame(tx,db,body.gameId);
      const account = await auth.getUser(request.actorUid).catch(()=>null);
      const currentGrant=(await tx.get(ref(db,"boxScoreStaff",request.actorUid))).data();
      if (!canSubmit({user:account},currentGrant,game,side)) fail(409,"The staff member is no longer authorized for this team.");
      if (request.gameStamp!==gameStamp(game)) fail(409,"Matchup changed. Ask the school to resubmit.");
      const box=cleanBoxScore(request.box,game,side);
      // A distinct collection: no official scoreboard, schedule, status, or notifications are changed.
      tx.set(published,{gameId:body.gameId,side,gameStamp:request.gameStamp,school:request.school,box,
        status:"approved",revision:request.revision,team:request.team,opponent:request.opponent,date:request.date,division:request.division,reviewedBy:actorUid,reviewedAt:FieldValue.serverTimestamp()});
    }
    tx.update(pending,{status:body.action==="approve"?"approved":"dismissed",reviewedBy:actorUid,reviewedAt:FieldValue.serverTimestamp()});
    audit(tx,db,FieldValue,body.action,actorUid,{gameId:body.gameId,side,revision:request.revision,submitterUid:request.actorUid});
  });
  return {ok:true};
}

export const makeHandler=(admin=getFirebaseAdmin)=>async function handler(req,res) {
  res.setHeader("Cache-Control","private, no-store");
  res.setHeader("Vary","Authorization");
  if (!["GET","POST"].includes(req.method)) { res.setHeader("Allow","GET, POST"); return res.status(405).json({error:"Method not allowed."}); }
  if (req.headers["sec-fetch-site"]==="cross-site") return res.status(403).json({error:"Cross-site requests are not allowed."});
  try {
    if (req.method==="POST" && !/^Bearer\s+\S+$/i.test(req.headers.authorization || "")) fail(403,"Sign in with an authorized account.");
    const services=admin(), {auth,db,FieldValue}=services;
    let identity=null;
    if (req.headers.authorization) identity=await staffIdentity(req,auth);
    if (req.method==="POST") {
      const body=parseBody(req);
      if (body.action!=="submit") return res.status(200).json(await adminAction(body,identity,services));
      needEnabled();
      if (!identity || isAdmin(identity)) fail(403,"Sign in as verified school staff.");
      if (!validId(body.gameId)) fail(400,"Invalid game identifier.");
      const side=getSide(body.side), id=recordId(body.gameId,side);
      const actorUid=identity.user.uid;
      const result=await db.runTransaction(async tx=>{
        const game=await getGame(tx,db,body.gameId);
        const grant=(await tx.get(ref(db,"boxScoreStaff",actorUid))).data();
        if (!canSubmit(identity,grant,game,side)) fail(403,"You may submit only for your assigned varsity team.");
        if (gameStamp(game)!==body.gameStamp) fail(409,"Matchup changed. Refresh.");
        const pending=ref(db,"boxScoreReview",id);
        const previous=(await tx.get(pending)).data();
        if (revision(body.revision)!==revision(previous?.revision)) fail(409,"The submission changed. Refresh before editing.");
        const box=cleanBoxScore(body.box,game,side);
        const nextRevision=revision(previous?.revision)+1;
        tx.set(pending,{gameId:body.gameId,side,gameStamp:gameStamp(game),team:side===0?game.team1:game.team2,
          opponent:side===0?game.team2:game.team1,date:game.date,division:game.division,
          school:grant.school,actorUid,email:grant.email,box,revision:nextRevision,status:"pending",submittedAt:FieldValue.serverTimestamp()});
        audit(tx,db,FieldValue,"submit",actorUid,{gameId:body.gameId,side,revision:nextRevision,playerCount:box.players.length,school:grant.school});
        return {ok:true,revision:nextRevision};
      });
      return res.status(200).json(result);
    }
    if (req.query?.view==="identity") {
      if (!identity) fail(403,"Sign in with an authorized account.");
      const grant=isAdmin(identity)?null:(await ref(db,"boxScoreStaff",identity.user.uid).get()).data();
      const staff=boxScoreEnabled() && identity.user.emailVerified && grant?.active===true && grant.email===normalizeEmail(identity.user.email);
      return res.status(200).json({admin:isAdmin(identity),staff:staff?grantView(grant,identity.user.uid):null,enabled:boxScoreEnabled()});
    }
    if (req.query?.view==="admin") {
      needAdmin(identity);
      const [staff,pending,published]=await Promise.all([
        db.collection("boxScoreStaff").limit(250).get(),
        db.collection("boxScoreReview").where("status","==","pending").limit(100).get(),
        db.collection("boxScores").where("status","==","approved").limit(100).get()
      ]);
      return res.status(200).json({enabled:boxScoreEnabled(),staff:staff.docs.map(d=>grantView(d.data(),d.id)),pending:pending.docs.map(d=>requestView(d.data(),d.id)),published:published.docs.map(d=>({id:d.id,...requestView(d.data(),d.id)}))});
    }
    const id=req.query?.gameId;
    const data=await db.runTransaction(async tx=>{
      const game=await getGame(tx,db,id), boxes=[], editable=[];
      const grant=identity && !isAdmin(identity)?(await tx.get(ref(db,"boxScoreStaff",identity.user.uid))).data():null;
      for (const side of [0,1]) {
        const key=recordId(id,side);
        boxes.push(publicBoxScore((await tx.get(ref(db,"boxScores",key))).data(),game,side));
        if (canSubmit(identity,grant,game,side)) {
          const p=(await tx.get(ref(db,"boxScoreReview",key))).data();
          editable.push({side,revision:revision(p?.revision),pending:p?.gameStamp===gameStamp(game)?requestView(p,key):null});
        }
      }
      return { gameStamp:gameStamp(game),boxes,editable,enabled:boxScoreEnabled() };
    });
    return res.status(200).json(data);
  } catch (e) {
    if (e.status) return res.status(e.status).json({error:e.message});
    console.error("Box scores unavailable:",e?.code||e?.name);
    return res.status(503).json({error:"Box scores temporarily unavailable."});
  }
};
export default makeHandler();
