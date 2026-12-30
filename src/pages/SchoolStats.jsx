import React,{useEffect,useState} from "react";
import { Link } from "react-router-dom";
import { signInWithEmailAndPassword, signOut, sendEmailVerification, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../firebase";
import { boxScoreSchools,canonicalBoxScoreSchool,basketballStandingsDivisions } from "../basketballStandings.js";
import { boxScoreRequest } from "../boxScoreClient";
import { StatsTable } from "../components/BoxScore";
import "../components/BoxScore.css";

function StaffSignIn(){
  const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  async function doAuth(e,reset=false){
    e?.preventDefault();setBusy(true);setMessage("");
    try{
      if(reset){await sendPasswordResetEmail(auth,email.trim());setMessage("If this account exists, a password setup/reset link has been sent.");}
      else await signInWithEmailAndPassword(auth,email.trim(),password);
    }catch{setMessage("Unable to sign in or reset your password. Check your school email and contact LocalScoresHQ if needed.");}
    finally{setBusy(false);}
  }
  return <form onSubmit={e=>doAuth(e,false)}>
    <p>For authorized school staff only. Contact LocalScoresHQ through your official school email to request an account and assignment. Creating an account or verifying an email alone does not grant access.</p>
    <label>School email<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
    <button type="submit" className="box-score-button primary" disabled={busy}>School staff sign in</button>
    <button type="button" className="box-score-button" disabled={busy||!email} onClick={e=>doAuth(e,true)}>Set or reset password</button>
    {message&&<p role="status">{message}</p>}
  </form>;
}

export default function SchoolStats({account,identity,games,onOpenGame,onRefreshIdentity}){
  const [message,setMessage]=useState("");
  const [division,setDivision]=useState("");
  const assignments=identity?.staff;
  const schoolGames=games.filter(g=>g.sport==="Basketball"&&!g.forfeit&&!/cancel|postpon|forfeit/i.test(g.status||"")&&assignments?.divisions?.includes(g.division)&&
    (!division||g.division===division)&&[g.team1,g.team2].some(t=>canonicalBoxScoreSchool(t)===assignments?.school))
    .sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  return <section className="school-stats-page"><h1>School staff box scores</h1>
    {!account?<StaffSignIn/>:<>
      <button type="button" className="box-score-button" onClick={()=>signOut(auth)}>Sign out</button>
      {!identity?<p role="status">Checking your school access… <button type="button" className="box-score-button" onClick={onRefreshIdentity}>Retry</button></p>
        :identity.unavailable?<p role="alert">Unable to confirm access. <button type="button" className="box-score-button" onClick={onRefreshIdentity}>Retry</button></p>
        :!account.emailVerified&&!identity.admin?<><p>Verify your school email before requesting access.</p><button type="button" className="box-score-button" onClick={async()=>{try{await sendEmailVerification(auth.currentUser);setMessage("Verification email sent.");}catch{setMessage("Unable to send verification email. Try again later.");}}}>Send verification email</button><button type="button" className="box-score-button" onClick={onRefreshIdentity}>I've verified my email</button></>
        :identity.admin?<p>You're signed in as site administrator. <Link to="/admin/box-scores">Manage staff and review submissions</Link>.</p>
        :!assignments?<><p>{identity.enabled?"Your account is not assigned to a school team yet. Contact LocalScoresHQ through your official school email.":"School staff submissions are not enabled yet."}</p><button type="button" className="box-score-button" onClick={onRefreshIdentity}>Refresh access</button></>
        :<>
          <h2>{assignments.school}</h2><p>Access: {assignments.divisions.join(" and ")}. Choose a game and open its Box score section to submit stats for your team only.</p>
          {assignments.divisions.length>1&&<label>Team<select value={division} onChange={e=>setDivision(e.target.value)}><option value="">Both varsity teams</option>{assignments.divisions.map(d=><option key={d}>{d}</option>)}</select></label>}
          {schoolGames.length?schoolGames.map(g=><article key={g.id}><small>{g.date} · {g.division}</small><h3>{g.team1} vs {g.team2}</h3><button type="button" className="box-score-button" onClick={()=>onOpenGame(g)}>Open game</button></article>):<p>No games for this assignment.</p>}
        </>}
      {message&&<p role="status">{message}</p>}
    </>}
  </section>;
}
function AdminReview({item,action,busy}) {
  return <article><strong>{item.team||item.school} · {item.date||item.gameId}</strong>
    {item.opponent&&<p>vs {item.opponent} · {item.division}</p>}
    {item.box&&<><p>{item.box.periods.map((p,i)=>(i<4?"Q"+(i+1):"OT"+(i-3))+": "+(p??"—")).join(" · ")}<br/>Reported total: {item.box.reportedTotal??"—"}</p><StatsTable box={item.box}/></>}
    <div className="box-score-actions">
      {item.status==="pending"?<>
        <button type="button" className="box-score-button primary" disabled={busy} onClick={()=>action("approve",item)}>Approve & publish stats</button>
        <button type="button" className="box-score-button" disabled={busy} onClick={()=>action("dismiss",item)}>Dismiss</button>
      </>:<button type="button" className="box-score-button" disabled={busy} onClick={()=>action("unpublish",item)}>Unpublish stats</button>}
    </div>
  </article>;
}
export function AdminBoxScores(){
  const [data,setData]=useState(null),[error,setError]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  const [email,setEmail]=useState(""),[school,setSchool]=useState(""),[role,setRole]=useState("coach"),[divisions,setDivisions]=useState([]),[verified,setVerified]=useState(false);
  async function load(){setData(await boxScoreRequest({view:"admin"}));}
  useEffect(()=>{load().catch(e=>setError(e.message));},[]);
  async function change(body,confirmMessage){
    if (busy||confirmMessage&&!window.confirm(confirmMessage))return;
    setBusy(true);setError("");setMessage("");
    try{await boxScoreRequest({},body);await load();setMessage("Changes saved.");}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  return <section className="school-stats-page"><h1>School staff access & box scores</h1><p>Manage verified varsity school staff and review submissions. Approval publishes only the box score; never changes the official game score.</p>
    {!data&&!error&&<p role="status">Loading…</p>}{error&&<p role="alert" className="box-score-error">{error}</p>}{message&&<p role="status">{message}</p>}
    <button type="button" className="box-score-button" onClick={()=>load().catch(e=>setError(e.message))} disabled={busy}>Refresh</button>
    {data&&<>
      {!data.enabled&&<p role="status">School submissions are disabled. Configure owner authorization and review Firestore security rules before enabling them.</p>}
      <h2>Grant a staff assignment</h2>
      <form onSubmit={e=>{e.preventDefault();void change({action:"grant",email,school,role,divisions,verifiedSchoolStaff:verified},"Confirm verified staff access for "+email+" at "+school+"? This replaces any current assignment.");}}>
        <label>Verified school email<input type="email" required value={email} onChange={e=>{setEmail(e.target.value);setVerified(false);}}/></label>
        <label>School<select required value={school} onChange={e=>{setSchool(e.target.value);setVerified(false);}}><option value="">Choose a school</option>{boxScoreSchools.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>Role<select value={role} onChange={e=>{setRole(e.target.value);setVerified(false);}}><option value="coach">Coach</option><option value="athletic department">Athletic department</option></select></label>
        <fieldset><legend>Assigned varsity teams</legend>{basketballStandingsDivisions.map(d=><label className="box-score-check" key={d}><input type="checkbox" checked={divisions.includes(d)} onChange={e=>{setVerified(false);setDivisions(current=>e.target.checked?[...current,d]:current.filter(x=>x!==d));}}/>{d}</label>)}</fieldset>
        <label className="box-score-check"><input type="checkbox" checked={verified} onChange={e=>setVerified(e.target.checked)}/>I verified this person's role, official school email and assigned teams directly with the school.</label>
        <button type="submit" className="box-score-button primary" disabled={!data.enabled||!verified||!divisions.length||busy}>Grant access</button>
      </form>
      <h2>Staff assignments</h2>{data.staff.length?data.staff.map(s=><article key={s.uid}><strong>{s.school} · {s.role}</strong><p>{s.email}<br/>{s.divisions.join(" / ")} · {s.active?"Active":"Revoked"}</p>{s.active&&<button className="box-score-button" disabled={busy} type="button" onClick={()=>change({action:"revoke",uid:s.uid},"Revoke this staff member's access? Published stats remain until you unpublish them.")}>Revoke</button>}</article>):<p>No school accounts assigned.</p>}
      <h2>Pending review</h2>{data.pending.length?data.pending.map(item=><AdminReview key={item.id} item={item} busy={busy||!data.enabled} action={(action,item)=>change({action,gameId:item.gameId,side:item.side,revision:item.revision},action==="approve"?"Publish these school-reported stats?":"Dismiss this submission?")}/>):<p>No pending submissions.</p>}
      <h2>Published box scores</h2>{data.published.length?data.published.map(item=><AdminReview key={item.id} item={item} busy={busy} action={(action,item)=>change({action,gameId:item.gameId,side:item.side,revision:item.revision},"Remove this box score from public view?")}/>):<p>No published box scores.</p>}
    </>}
  </section>;
}
