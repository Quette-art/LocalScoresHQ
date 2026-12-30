import test from "node:test";
import assert from "node:assert/strict";
import { makeHandler } from "../api/box-scores.js";
import { cleanBoxScore, canSubmit, publicBoxScore, gameStamp } from "../server/boxScorePolicy.js";
import { isAdminIdentity } from "../server/adminAuth.js";
import { readFileSync } from "node:fs";

const game = {id:"test-bb",sport:"Basketball",division:"Boys Varsity",date:"2026-12-11",team1:"Theodore Roosevelt",team2:"College Park Academy",score1:56,score2:48};
const school = { uid:"coach",email:"coach@school.edu",emailVerified:true,customClaims:{} };
const admin = { uid:"owner",email:"owner@example.com",emailVerified:true,customClaims:{admin:true} };
const grant = {active:true,email:school.email,school:game.team1,role:"coach",divisions:["Boys Varsity"]};
const box = {periods:[14,14,14,14],players:[{jersey:"10",points:56}],reportedTotal:56,allPlayers:true,authorizedNames:true};
const env = { LSHQ_SCHOOL_BOX_SCORES_ENABLED:"true" };
test("a password sign-in, unverified email or stale admin claim never confers administrator access",()=>{
  assert.equal(isAdminIdentity({decoded:{firebase:{sign_in_provider:"password"}},user:school},{}),false);
  assert.equal(isAdminIdentity({decoded:{admin:true},user:school},{}),false);
  assert.equal(isAdminIdentity({decoded:{admin:true},user:admin},{}),true);
  assert.equal(isAdminIdentity({decoded:{},user:{...admin,emailVerified:false}},{LSHQ_ADMIN_EMAILS:admin.email}),false);
  assert.equal(isAdminIdentity({decoded:{},user:admin},{LSHQ_ADMIN_EMAILS:admin.email}),true);
});
test("school, assignment, active grant, verified school email and feature switch are required",()=>{
  const id={user:school};
  assert.equal(canSubmit(id,grant,game,0,env),true);
  assert.equal(canSubmit(id,grant,{...game,team1:"Roosevelt"},0,env),true);
  assert.equal(canSubmit(id,grant,game,1,env),false);
  assert.equal(canSubmit(id,grant,{...game,division:"Girls Varsity"},0,env),false);
  assert.equal(canSubmit(id,grant,{...game,division:"Boys JV"},0,env),false);
  assert.equal(canSubmit(id,{...grant,active:false},game,0,env),false);
  assert.equal(canSubmit(id,grant,game,0,{}),false);
  assert.equal(canSubmit({user:{...school,emailVerified:false}},grant,game,0,env),false);
  assert.equal(canSubmit({user:{...school,email:"other@school.edu"}},grant,game,0,env),false);
  assert.equal(canSubmit(id,grant,{...game,status:"canceled"},0,env),false);
});
test("quarters, overtime, player stats, optional data and official final consistency",()=>{
  const actual=cleanBoxScore(box,game,0);
  assert.equal(actual.reportedTotal,56);
  assert.deepEqual(actual.periods,[14,14,14,14]);
  assert.equal(actual.players[0].rebounds,null);
  assert.equal(cleanBoxScore({...box,players:[],allPlayers:false,periods:[0,null,null,16],reportedTotal:56},game,0).periods[0],0);
  assert.equal(cleanBoxScore({...box,players:[],allPlayers:false,periods:[10,10,10,10,16],reportedTotal:null},game,0).reportedTotal,56);
  for(const bad of [
    {...box,periods:[15,14,14,14]},
    {...box,reportedTotal:55},
    {...box,authorizedNames:false},
    {...box,players:[{name:"bad@example.com",points:56}]},
    {...box,players:[{jersey:"1",points:56},{jersey:"1",points:0}]},
    {...box,players:[{jersey:"10",points:56,fgMade:2,fgAttempted:1}]},
    {...box,players:[{jersey:"10",points:56,fgMade:2,threeMade:3}]},
    {...box,players:[{jersey:"10",points:56,fgMade:20,threeMade:3,ftMade:1}]},
    {...box,players:[{jersey:"10",points:57}]},
    {...box,players:[{jersey:"10",points:55}]}
  ]) assert.throws(()=>cleanBoxScore(bad,game,0));
  assert.throws(()=>cleanBoxScore(box,{...game,forfeit:true},0));
  const published={status:"approved",gameStamp:gameStamp(game),school:game.team1,side:0,box:actual,reviewedBy:"private-owner",email:"private@email.edu"};
  const publicStats=publicBoxScore(published,game,0);
  assert.equal(publicStats.school,game.team1);
  assert.equal(publicStats.email,undefined);
  assert.equal(publicBoxScore(published,{...game,score1:55},0),null);
  assert.equal(publicBoxScore({...published,status:"pending"},game,0),null);
});
function fake(){
  const store=new Map([["games/"+game.id,game],["boxScoreStaff/coach",grant]]);
  const users={coach:school,owner:admin,fan:{uid:"fan",email:"fan@example.com",emailVerified:true,customClaims:{}},
    other:{uid:"other",email:"other@school.edu",emailVerified:false,customClaims:{}}};
  let counter=0;
  const collection=c=>({
    doc:(id=String(++counter))=>({path:c+"/"+id,get:async()=>snap(c+"/"+id)}),
    limit:n=>query(c,n),
    where:(key,op,value)=>({limit:n=>query(c,n,key,value)})
  });
  const snap=path=>({id:path.split("/").at(-1),exists:store.has(path),data:()=>structuredClone(store.get(path))});
  const query=(c,n,key,val)=>({get:async()=>({docs:[...store.keys()].filter(k=>k.startsWith(c+"/")&&(!key||store.get(k)[key]===val)).slice(0,n).map(snap)})});
  const db={collection,runTransaction:async fn=>{
    const updates=[];let wrote=false;
    const read=ref=>{assert.equal(wrote,false,"all reads before writes");return snap(ref.path)};
    const result=await fn({get:async r=>read(r),getAll:async(...refs)=>refs.map(read),
      set:(r,v)=>{wrote=true;updates.push(()=>store.set(r.path,structuredClone(v)))},
      create:(r,v)=>{wrote=true;updates.push(()=>{assert.ok(!store.has(r.path));store.set(r.path,structuredClone(v));})},
      update:(r,v)=>{wrote=true;updates.push(()=>store.set(r.path,{...store.get(r.path),...structuredClone(v)}))}
    }); updates.forEach(update=>update());return result;
  }};
  const auth={
    verifyIdToken:async (token,revoked)=>{assert.equal(revoked,true);if(!users[token])throw Error("bad token");return {uid:token,...users[token].customClaims}},
    getUser:async uid=>{if(!users[uid])throw Error();return users[uid]},
    getUserByEmail:async email=>{const user=Object.values(users).find(v=>v.email===email);if(!user)throw Error();return user}
  };
  const handler=makeHandler(()=>({db,auth,FieldValue:{serverTimestamp:()=>1}}));
  const request=async(token,body,query={gameId:game.id})=>{
    const result={};
    await handler({method:body?"POST":"GET",body,query,headers:token?{authorization:"Bearer "+token}:{}},
      {setHeader(){},status(code){result.status=code;return this;},json(data){result.data=data;return this;}});
    return result;
  };
  return {store,users,request};
}
test("actual box-score endpoint enforces staff scope, owner approval, view privacy, revision and revocation",async()=>{
  const old=process.env.LSHQ_SCHOOL_BOX_SCORES_ENABLED;process.env.LSHQ_SCHOOL_BOX_SCORES_ENABLED="true";
  try{
    const {store,users,request}=fake();
    const data={action:"submit",gameId:game.id,side:0,revision:0,gameStamp:gameStamp(game),box};
    assert.equal((await request(null,data)).status,403);
    assert.equal((await request("fan",data)).status,403);
    assert.equal((await request("coach",{...data,side:1})).status,403);
    assert.equal((await request("coach",{...data,gameStamp:"forged"})).status,409);
    assert.equal((await request("coach",{...data,box:{...box,reportedTotal:57}})).status,400);
    assert.equal((await request("coach",{action:"grant",email:"fan@example.com",school:game.team1,divisions:["Boys Varsity"],role:"coach",verifiedSchoolStaff:true})).status,403);
    assert.equal((await request("owner",{action:"grant",email:users.other.email,school:game.team1,divisions:["Girls Varsity"],role:"coach",verifiedSchoolStaff:true})).status,400);
    assert.deepEqual((await request("coach")).data.editable.map(e=>e.side),[0]);
    assert.equal((await request("coach",data)).status,200);
    assert.equal((await request("coach",data)).status,409);
    assert.deepEqual((await request()).data.boxes,[null,null]);
    assert.deepEqual((await request()).data.editable,[]);
    assert.equal((await request("coach",null,{view:"admin"})).status,403);
    const action={action:"approve",gameId:game.id,side:0,revision:1};
    assert.equal((await request("coach",action)).status,403);
    assert.equal((await request("owner",action)).status,200);
    const published=(await request()).data;
    assert.equal(published.boxes[0].reportedTotal,56);
    assert.equal(published.boxes[0].email,undefined);
    assert.equal(published.boxes[0].reviewedBy,undefined);
    assert.equal(published.boxes[1],null);
    assert.deepEqual(store.get("games/"+game.id),game);
    assert.equal([...store.keys()].some(key=>key.startsWith("scores/")),false);
    assert.equal((await request("coach",{...data,revision:1})).status,200);
    assert.equal((await request("owner",{action:"revoke",uid:"coach"})).status,200);
    assert.equal((await request("coach",{...data,revision:2})).status,403);
    assert.equal((await request("owner",{...action,revision:2})).status,409);
    assert.equal((await request("owner",{action:"unpublish",gameId:game.id,side:0,revision:1})).status,200);
    assert.deepEqual((await request()).data.boxes,[null,null]);
    assert.ok([...store.keys()].filter(key=>key.startsWith("boxScoreAudit/")).length>=5);
    users.other.emailVerified=true;
    assert.equal((await request("owner",{action:"grant",email:users.other.email,school:game.team1,divisions:["Girls Varsity"],role:"coach",verifiedSchoolStaff:true})).status,200);
    assert.equal((await request("other",data)).status,403);
    process.env.LSHQ_SCHOOL_BOX_SCORES_ENABLED="false";
    assert.equal((await request("owner",{action:"grant",email:users.other.email,school:game.team1,divisions:["Girls Varsity"],role:"coach",verifiedSchoolStaff:true})).status,503);
  }finally{if(old===undefined)delete process.env.LSHQ_SCHOOL_BOX_SCORES_ENABLED;else process.env.LSHQ_SCHOOL_BOX_SCORES_ENABLED=old;}
});
test("staff and admin routes are linked; private photo is not included in request",()=>{
 const app=readFileSync(new URL("../src/AppContent.jsx",import.meta.url),"utf8");
 const photo=readFileSync(new URL("../src/components/BoxScore.jsx",import.meta.url),"utf8");
 const config=JSON.parse(readFileSync(new URL("../vercel.json",import.meta.url),"utf8"));
 assert.match(app,/path="\/school-stats"/);assert.match(app,/path="\/admin\/box-scores"/);
 assert.match(app,/if\(identity.admin\)setAdminUser\(user\)/);
 assert.match(photo,/URL.createObjectURL\(file\)/);assert.match(photo,/URL.revokeObjectURL\(image\)/);
 assert.match(photo,/Submit for review/);
 assert.match(photo,/action:"submit",gameId:String\(game.id\),side,gameStamp:stamp,revision:entry.revision,box\}/);
 assert.equal(config.rewrites.find(r=>r.source==="/school-stats").destination,"/index.html");
});
