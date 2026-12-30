import React, {useEffect,useState} from "react";
import { Link } from "react-router-dom";
import { boxScoreRequest } from "../boxScoreClient";
import "./BoxScore.css";

const fields = [
  ["points","PTS"],["rebounds","REB"],["assists","AST"],["steals","STL"],["blocks","BLK"],["turnovers","TO"],
  ["fgMade","FGM"],["fgAttempted","FGA"],["threeMade","3PM"],["threeAttempted","3PA"],["ftMade","FTM"],["ftAttempted","FTA"]
];
const periodLabel=i=>i<4?"Q"+(i+1):"OT"+(i-3);
const blankPlayer=()=>({name:"",jersey:"",...Object.fromEntries(fields.map(([k])=>[k,""]))});
const blankBox=()=>({periods:["","","",""],players:[],reportedTotal:"",allPlayers:false,authorizedNames:false});
const display=v=>v===null||v===undefined||v===""?"—":v;
function statValue(player,key){ return display(player[key]); }
export function StatsTable({box}) {
  if (!box?.players?.length) return null;
  const activeFields=fields.filter(([key])=>box.players.some(p=>p[key]!=null));
  return <div className="box-score-scroll" tabIndex={0} aria-label="Player statistics, horizontally scrollable">
    <table className="box-score-table"><thead><tr><th scope="col">Player</th>
      {activeFields.map(([key,label])=><th scope="col" key={key}>{label}</th>)}</tr></thead><tbody>
      {box.players.map((p,i)=><tr key={i}><th scope="row">{p.jersey!=null?"#"+p.jersey+" ":""}{p.name}</th>
        {activeFields.map(([key])=><td key={key}>{statValue(p,key)}</td>)}</tr>)}</tbody></table>
  </div>;
}
function PhotoAid({onRead}) {
  const [image,setImage]=useState(null),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
  useEffect(()=>()=>{if(image)URL.revokeObjectURL(image);},[image]);
  async function choose(e) {
    const file=e.target.files?.[0]; e.target.value="";
    if(!file)return;
    if(!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)||file.size>15*1024*1024){setNotice("Choose a photo (JPEG, PNG, WebP or HEIC), up to 15 MB.");return;}
    setImage(URL.createObjectURL(file));setNotice("");onRead("");
    // Never upload or persist the scorebook image. Native TextDetector may be absent, notably on many iPhones.
    if(typeof window.TextDetector!=="function"){setNotice("Automatic reading is unavailable on this device. Use the photo as a reference while entering stats below.");return;}
    setBusy(true);
    try{
      const bitmap=await createImageBitmap(file);
      try {
        const result=await new window.TextDetector().detect(bitmap);
        const text=result.map(line=>line.rawValue).join("\n");
        onRead(text);
        setNotice(text?"Some text was read on this device. Review any suggestions carefully; handwriting can be misread.":"No readable text found. Enter the stats manually from your photo.");
      } finally {bitmap.close();}
    }catch{setNotice("This photo couldn't be read automatically. Enter the stats manually from your photo.");}finally{setBusy(false);}
  }
  return <div className="box-score-photo"><h4>Use a scorebook photo (optional)</h4>
    <p>Take or choose a photo, then enter and review the numbers. The photo stays on this device until you close the form and is never shared.</p>
    <label className="box-score-button box-score-file">Take photo<input type="file" accept="image/*" capture="environment" onChange={choose} disabled={busy}/></label>
    <label className="box-score-button box-score-file">Choose photo<input type="file" accept="image/*" onChange={choose} disabled={busy}/></label>
    {image&&<><img className="box-score-image" src={image} alt="Private scorebook photo reference"/><button className="box-score-button" type="button" disabled={busy} onClick={()=>{setImage(null);setNotice("");onRead("");}}>Remove photo</button></>}
    {notice&&<p role="status">{notice}</p>}
  </div>;
}
// Prefill only explicit, unambiguous labels. Never infer columns or player identity from loose handwritten prose.
export function parseQuarterSuggestions(text) {
  const suggestions={};
  for (const match of text.matchAll(/\b(?:Q(?:UARTER)?\s*([1-4])|OT\s*([1-8]))\s*[:=]\s*(\d{1,3})\b/gi)){
    const index=match[1]?Number(match[1])-1:3+Number(match[2]);
    const points=Number(match[3]); if(points<=300){
      if(Object.hasOwn(suggestions,index))suggestions[index]=null;
      else suggestions[index]=points;
    }
  }
  return Object.entries(suggestions).filter(([,v])=>v!==null);
}
function EditForm({game,side,entry,stamp,onDone,onClose}) {
  const init=entry.pending?.box??blankBox();
  const [box,setBox]=useState(()=>({...init,periods:[...init.periods],players:init.players.map(p=>({...blankPlayer(),...p}))}));
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[rawText,setRawText]=useState(""),[confirmed,setConfirmed]=useState(false);
  const team=side===0?game.team1:game.team2;
  function patch(values){setConfirmed(false);setBox(b=>({...b,...values}));}
  function updatePlayer(i,key,value){patch({players:box.players.map((p,j)=>j===i?{...p,[key]:value}:p)});}
  async function save(e){
    e.preventDefault(); if(busy||!confirmed)return;
    setBusy(true);setError("");
    try{
      await boxScoreRequest({}, {action:"submit",gameId:String(game.id),side,gameStamp:stamp,revision:entry.revision,box});
      onDone();
    }catch(e){setError(e.message);}finally{setBusy(false);}
  }
  function applySuggestions(){
    const suggestions=parseQuarterSuggestions(rawText);
    if(!suggestions.length)return;
    const periods=[...box.periods];
    for(const [key,value] of suggestions){
      const idx=Number(key); while(periods.length<=idx)periods.push("");
      if(periods[idx]===""||periods[idx]==null)periods[idx]=value;
    }
    patch({periods});setRawText("");
  }
  return <form onSubmit={save} className="box-score-form">
    <h3>{team}: submit box score</h3>
    <p>Only your assigned team. Blank means unreported, not zero. This submits for LocalScoresHQ review and will not change the official final score.</p>
    <PhotoAid onRead={setRawText}/>
    {!!rawText&&<div className="box-score-photo"><label>Recognized text (not verified)<textarea value={rawText} onChange={e=>setRawText(e.target.value)} rows="4"/></label>
      <p>Correct any misread labels, e.g. Q1: 15. Only clearly labeled quarter scores will be suggested; player stats must be entered manually.</p>
      <button type="button" className="box-score-button" disabled={!parseQuarterSuggestions(rawText).length} onClick={applySuggestions}>Prefill empty labeled quarters</button></div>}
    <fieldset><legend>Scoring by period</legend>
      <div className="box-score-periods">{box.periods.map((p,i)=><label key={i}>{periodLabel(i)}<input type="number" inputMode="numeric" min="0" max="300" step="1" value={p??""} onChange={e=>patch({periods:box.periods.map((v,j)=>j===i?e.target.value:v)})}/></label>)}</div>
      <div className="box-score-actions"><button className="box-score-button" type="button" disabled={box.periods.length>=12} onClick={()=>patch({periods:[...box.periods,""]})}>+ Overtime</button>{box.periods.length>4&&<button className="box-score-button" type="button" onClick={()=>patch({periods:box.periods.slice(0,-1)})}>Remove last OT</button>}</div>
      <label>Team's reported final total (optional)<input type="number" min="0" max="300" inputMode="numeric" value={box.reportedTotal??""} onChange={e=>patch({reportedTotal:e.target.value})}/></label>
    </fieldset>
    <fieldset><legend>Player stats (optional)</legend><p>Enter only school-approved display names or jersey numbers, never contact details or student IDs.</p>
      {box.players.map((p,i)=><details open key={i} className="box-score-player"><summary>{p.name||("Player "+(i+1))}{p.jersey!=null&&p.jersey!==""?" #"+p.jersey:""}</summary>
        <label>School-approved display name<input maxLength="80" value={p.name??""} onChange={e=>updatePlayer(i,"name",e.target.value)}/></label>
        <label>Jersey number<input inputMode="numeric" maxLength="2" value={p.jersey??""} onChange={e=>updatePlayer(i,"jersey",e.target.value)}/></label>
        <div className="box-score-periods">{fields.map(([key,label])=><label key={key}>{label}<input type="number" min="0" max="300" inputMode="numeric" value={p[key]??""} onChange={e=>updatePlayer(i,key,e.target.value)}/></label>)}</div>
        <button type="button" className="box-score-button" onClick={()=>patch({players:box.players.filter((_,j)=>j!==i)})}>Remove player</button></details>)}
      <button type="button" className="box-score-button" disabled={box.players.length>=30} onClick={()=>patch({players:[...box.players,blankPlayer()]})}>+ Add player</button>
      {box.players.length>0&&<><label className="box-score-check"><input type="checkbox" checked={box.authorizedNames} onChange={e=>patch({authorizedNames:e.target.checked})}/>My school authorizes these player identifiers for public display.</label>
      <label className="box-score-check"><input type="checkbox" checked={box.allPlayers} onChange={e=>patch({allPlayers:e.target.checked})}/>This list includes all scoring players; points equal the team's final total.</label></>}
    </fieldset>
    <label className="box-score-check"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>I have checked every number, including any prefilled values, and confirm this submission.</label>
    {error&&<p role="alert" className="box-score-error">{error}</p>}
    <div className="box-score-actions"><button type="submit" className="box-score-button primary" disabled={!confirmed||busy}>{busy?"Submitting…":"Submit for review"}</button><button type="button" className="box-score-button" onClick={onClose} disabled={busy}>Cancel</button></div>
  </form>;
}
export default function BoxScore({game,account,staff}) {
  const [data,setData]=useState(null),[err,setErr]=useState(""),[side,setSide]=useState(null),[status,setStatus]=useState(""),[version,setVersion]=useState(0),[expanded,setExpanded]=useState(Boolean(staff));
  useEffect(()=>{
    setData(null);setErr("");setSide(null);
    if(!expanded)return;
    let ignored=false;
    boxScoreRequest({gameId:String(game.id)},null,!!account).then(d=>{if(!ignored)setData(d);}).catch(async e=>{
      if(ignored)return;
      if(e.status===403&&account){try{const d=await boxScoreRequest({gameId:String(game.id)},null,false);if(!ignored)setData(d);return;}catch{}}
      if(!ignored)setErr(e.message);
    });
    return()=>{ignored=true;};
  },[game.id,game.team1,game.team2,game.score1,game.score2,game.status,account,expanded,version]);
  if (game.sport!=="Basketball"||!["Boys Varsity","Girls Varsity"].includes(game.division)||game.forfeit) return null;
  const boxes=data?.boxes||[null,null];
  const count=Math.max(4,...boxes.map(b=>b?.periods?.length||0));
  const entry=data?.editable?.find(e=>e.side===side);
  return <section className="box-score-card">
    <button type="button" className="box-score-toggle" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><span>Box score</span><span aria-hidden="true">{expanded?"−":"+"}</span></button>
    {expanded&&<>
      {err?<p role="alert" className="box-score-error">{err} <button type="button" className="box-score-button" onClick={()=>setVersion(v=>v+1)}>Retry</button></p>:!data?<p role="status">Loading box score…</p>:!boxes.some(Boolean)?<p>No school-reported box score yet.</p>:<>
        <p className="box-score-attribution">School-reported statistics, reviewed by LocalScoresHQ. Blank entries are unreported. Reported totals do not replace the official score above.</p>
        <div className="box-score-scroll" tabIndex={0} aria-label="Quarter scores, horizontally scrollable"><table className="box-score-table"><thead><tr><th scope="col">Team</th>{Array.from({length:count},(_,i)=><th scope="col" key={i}>{periodLabel(i)}</th>)}<th scope="col">Reported</th></tr></thead><tbody>
          {[game.team1,game.team2].map((name,i)=><tr key={i}><th scope="row">{name}</th>{Array.from({length:count},(_,j)=><td key={j}>{display(boxes[i]?.periods?.[j])}</td>)}<td>{display(boxes[i]?.reportedTotal)}</td></tr>)}
        </tbody></table></div>
        {boxes.map((box,i)=>box?.players?.length>0&&<div key={i}><h3>{i===0?game.team1:game.team2}</h3><StatsTable box={box}/></div>)}
      </>}
      {data?.editable?.map(e=><div key={e.side} className="box-score-staff-row">
        <strong>{e.side===0?game.team1:game.team2}</strong>
        {e.pending&&<span>Submission: {e.pending.status}</span>}
        <button type="button" className="box-score-button" onClick={()=>{setSide(e.side);setStatus("");}}>{e.pending?"Update stats":"Submit stats"}</button>
      </div>)}
      {entry&&<EditForm key={side} game={game} side={side} entry={entry} stamp={data.gameStamp} onClose={()=>setSide(null)} onDone={()=>{setSide(null);setStatus("Submitted for review. The public box score is unchanged until approved.");setVersion(v=>v+1);}}/>}
      {status&&<p role="status">{status}</p>}
      {data?.enabled&&!account&&<Link className="box-score-button" to="/school-stats">School staff sign in</Link>}
    </>}
  </section>;
}
