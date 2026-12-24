"use client";
import {useState,useEffect,useRef,type CSSProperties} from "react";
import Link from "next/link";
import {Icon} from "../icons";
import {byGroup,findRepos,groups,type Group,type Inventory,type LinkItem,type Repo} from "@/lib/ecosystem/model";
import type {Focus} from "@/lib/ecosystem/layout";
import {NetworkMap} from "./map";
import {SketchBoard} from "./sketch-board";

const tabs=[["Map","flow"],["Tree","tree"],["Ideas","spark"],["Triage","filter"]] as const;
const day=(s:string|null)=>s?.slice(0,10)??"Unknown";
const home={kind:"home"} as const;
const dateTime=(s:string)=>new Date(s).toLocaleString("en-US",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
function Links({list,label}:{list:LinkItem[];label:string}) {
  return list.length>0 && <section className="net-links"><h3>{label}</h3>{list.map(l=><a key={l.url} href={l.url} target="_blank" rel="noreferrer">{l.title}<Icon name="arrowUpRight" size={13}/></a>)}</section>;
}
function Panel({repo,group,data,choose,add,close}:{repo?:Repo;group?:Group;data:Inventory;choose:(v:Focus)=>void;add:(s:string)=>void;close:()=>void}){
  const team=data.audience==="team",r=repo?.review;
  const g=repo?.group||group!;
  const outgoing=repo?data.repos.filter(b=>repo.dependencies.includes(b.name)):data.repos.filter(b=>b.group===g);
  const incoming=repo?data.repos.filter(b=>b.dependencies.includes(repo.name)):[];
  const list=(title:string,repos:Repo[])=><section className="net-links">
    <h3>{title} · {repos.length}</h3>
    {repos.map(item=><button key={item.name} onClick={()=>choose({kind:"repo",name:item.name})}>{item.title}<Icon name="chevRight"/></button>)}
  </section>;
  return <aside className="net-panel" aria-label="Details" style={{"--tone":groups[g].color,"--tint":groups[g].tint} as CSSProperties}>
    <div className="net-panel-top"><button onClick={()=>choose(repo?{kind:"group",group:g}:home)}><Icon name="chevLeft"/>{repo?g:"All topics"}</button>
      <button aria-label="Close details" onClick={close}><Icon name="x" size={18}/></button></div>
    <div className="net-panel-body">
      <div className="net-icon"><Icon name={groups[g].icon} size={24}/></div>
      <h2>{repo?.title||g}</h2>
      {repo&&<small>{repo.name} · {repo.visibility}{repo.archived?" · archived":""}</small>}
      <p>{repo?repo.description:groups[g].text}</p>
      <div className="net-links-row">
        {repo&&<a href={repo.url} target="_blank" rel="noreferrer">Repository <Icon name="arrowUpRight" size={14}/></a>}
        <Link href={repo?.guide||groups[g].guide}>{repo?.guide?"Read guide":"Topic guide"} <Icon name="arrowRight" size={14}/></Link>
      </div>
      {repo&&<>
        <button className="atlas-primary" onClick={()=>add(repo.name)}><Icon name="plus"/>Add to {team?"team board":"ideas"}</button>
        <dl>
          <dt>Language</dt><dd>{repo.language||"Unlisted"}</dd><dt>Last push</dt><dd>{day(repo.pushedAt)}</dd>
          <dt>Open issues + PRs</dt><dd><a href={repo.url+"/issues"} target="_blank" rel="noreferrer">{repo.work??"View"} ↗</a></dd>
        </dl>
        <div className="net-links-row">{["issues","pulls","projects"].map((s,i)=><a key={s} href={repo.url+"/"+s} target="_blank" rel="noreferrer">{["Issues","PRs","Projects"][i]} ↗</a>)}</div>
      </>}
      {team && repo && (r?<section className="net-review">
        <h3>{r.status} · {day(data.reviewedAt)}</h3>
        <p>{r.summary}</p>{r.archiveReview&&<p><strong>Archive review</strong> {r.archiveReview}</p>}
        <dl><dt>Checks at review</dt><dd>{r.ci??"Unknown"}</dd>
          <dt>Source flags</dt><dd>{r.markers??"Unscanned"}</dd>
          <dt>Reviewed head</dt><dd>{r.head?.slice(0,8)??"Unknown"}</dd>
          <dt>Manifest pin</dt><dd>{r.pin?.slice(0,10)??"Unpinned"}</dd>
          <dt>Local head</dt><dd>{r.localHead?.slice(0,8)??"Missing"}</dd>
        </dl>
        <Links list={r.boards} label="Project boards"/><Links list={r.openIssues} label="Open issues"/>
        <Links list={r.plans} label="Planning files"/><Links list={r.evidence} label="Source evidence"/>
      </section>:<p>No matching review. Open GitHub to check current work.</p>)}
      {list(repo?(team?"Depends on":"Explore next"):"Repositories",outgoing)}
      {incoming.length>0&&list(team?"Used by":"Related projects",incoming)}
      {repo&&<p className="net-caption">{team?"Connections come from the reviewed manifest. Source flags need verification.":"Connections suggest a reading order. They do not certify a working integration."}</p>}
    </div>
  </aside>;
}

export function Explorer({team,login,group,repo}:{team:boolean;login:boolean;group?:string;repo?:string}) {
  const [data,setData]=useState<Inventory>(),[status,setStatus]=useState(0),[tick,refresh]=useState(0);
  const [tab,setTab]=useState<string>("Map"), [focus,setFocus]=useState<Focus>(home);
  const [query,search]=useState(""),[filter,setFilter]=useState("All"),[pin,setPin]=useState<string>();
  const [boardOpened,openBoard]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  function show(t:string) {
    setTab(t);
    if(t==="Ideas")openBoard(true);else setPin(undefined);
    search("");
  }
  useEffect(()=>{
    let live=true;
    const ctrl=new AbortController();
    setStatus(0);
    fetch("/api/ecosystem?view="+(team?"team":"public"),{signal:ctrl.signal,cache:"no-store"})
      .then(async res=>{
        if(!live)return;
        if(!res.ok){setStatus(res.status);if(!team||res.status===401||res.status===403)setData(undefined);return}
        const d:Inventory=await res.json();
        if(!live)return;
        if(d.audience!==(team?"team":"public"))throw new Error();
        setData(d);setStatus(200);
        if(!tick){
          if(repo&&d.repos.some(r=>r.name===repo)) setFocus({kind:"repo",name:repo});
          else if(group&&d.repos.some(r=>r.group===group)) setFocus({kind:"group",group:group as Group});
        } else setFocus(home);
      }).catch(()=>{if(live){if(!team)setData(undefined);setStatus(503)}});
    return ()=>{live=false;ctrl.abort()};
  },[team,tick,group,repo]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(e.key==="Escape"){search("");setFocus(home);input.current?.blur()}
      if(e.key==="/" && !/TEXTAREA|INPUT|SELECT/.test((e.target as HTMLElement)?.tagName) && input.current){e.preventDefault();input.current.focus()}
    };
    const back=(e:PageTransitionEvent)=>{if(team&&e.persisted) location.reload()};
    document.addEventListener("keydown",key);window.addEventListener("pageshow",back);
    return ()=>{document.removeEventListener("keydown",key);window.removeEventListener("pageshow",back)};
  },[team]);
  const choose=(v:Focus)=>{setFocus(v);search("");};
  const go=(name:string)=>{show("Map");choose({kind:"repo",name})};
  if(!data) {
    const access=team&&(status===401||status===403);
    return <main className="net-empty">
      <Icon name={access?"lock":"flow"} size={38}/>
      <h1>{!status?"Loading the ecosystem…":access?"Team workspace":"Inventory unavailable"}</h1>
      <p>{!status?"Checking GitHub visibility.":access?
        (status===403?"This account does not have team access. ":"")+"Team planning requires a verified @citrate.ai or @getcitrate.ai address. "+(!login?"Citrate Identity sign-in is not connected on this deployment.":""):
        status===429?"Too many requests. Please wait a minute before retrying.":"The latest GitHub inventory could not be verified. No cached repository data is shown."}</p>
      {!!status&&<div className="atlas-actions">
        {access&&login&&<a className="atlas-primary" href="/api/auth/login?almanac=1">Sign in with Citrate</a>}
        {!access&&<button className="atlas-primary" onClick={()=>refresh(tick+1)}>Retry</button>}
        {team?<a className="atlas-secondary" href="/ecosystem">Explore public map</a>:<a className="atlas-secondary" href="https://github.com/CitrateNetwork">Open GitHub</a>}
      </div>}
    </main>;
  }
  const synced=team && "synced" in data && data.synced===true;
  const sourceHint=synced?"Reload the latest stored GitHub sync. Only a new import changes the sync time.":"Refresh repository data directly from GitHub.";
  const current=focus.kind==="repo"?data.repos.find(r=>r.name===focus.name):undefined;
  const selected=focus.kind==="group"?focus.group:undefined;
  const panel=(current||selected)&&tab!=="Ideas";
  const found=findRepos(data.repos,query);
  const filtered=found.filter(r=>filter==="All" || (filter==="Archive review"?!!r.review?.archiveReview:
    filter==="CI failed"?["FAILURE","ERROR"].includes(r.review?.ci??""):filter==="No review"?!r.review:r.review?.status===filter));
  const sections=byGroup(found);
  return <main className="net-shell">
    <div className="net-toolbar">
      <div className="net-heading"><h1>Ecosystem</h1><span>{data.repos.length} repos</span></div>
      <div className="net-tabs" role="group" aria-label="View">
        {tabs.filter(([t])=>team||t!=="Triage").map(([t,icon])=><button key={t} aria-pressed={tab===t} onClick={()=>show(t)}><Icon name={icon}/>{t}</button>)}
      </div>
      {tab!=="Ideas"&&<div className="net-search"><Icon name="search"/>
        <input ref={input} value={query} onChange={e=>search(e.target.value)} placeholder="Find a repository" aria-label="Find a repository"
          onKeyDown={e=>{if(e.key==="Enter"&&found.length)go(found[0].name)}}/>
        {query?<button aria-label="Clear search" onClick={()=>search("")}><Icon name="x"/></button>:<kbd>/</kbd>}
        {query&&tab==="Map"&&<div className="net-results">{found.map(r=><button key={r.name} onClick={()=>go(r.name)}>{r.title}<small>{r.group}</small></button>)}{!found.length&&<p>No matching repositories.</p>}</div>}
      </div>}
      <a className="net-switch" href={team?"/ecosystem":"/ecosystem?view=team"} title={team?"Go to public map":"Open team workspace"}><Icon name={team?"lock":"globe"}/>{team?"Team":"Public"}<Icon name="chevRight" size={13}/></a>
    </div>
    {tab!=="Ideas"&&<div className="net-path">
      <button onClick={()=>choose(home)}>All topics</button>
      {(current||selected)&&<><Icon name="chevRight" size={13}/><button onClick={()=>choose({kind:"group",group:current?.group||selected!})}>{current?.group||selected}</button></>}
      {current&&<><Icon name="chevRight" size={13}/><span>{current.title}</span></>}
      <span className="net-date" title={sourceHint}>{synced?"GitHub sync":"GitHub"} · {status===0?(synced?"Reloading…":"Refreshing…"):(status!==200?(synced?"Reload failed · ":"Refresh failed · "):"")+dateTime(data.checkedAt)}</span>
      <button aria-label={synced?"Reload latest GitHub sync":"Refresh inventory"} title={sourceHint} onClick={()=>refresh(tick+1)}><Icon name="refresh" size={14}/></button>
    </div>}
    <div className="net-content" hidden={tab==="Ideas"}>
      {tab==="Map"&&<NetworkMap key={JSON.stringify(focus)} repos={data.repos} focus={focus} choose={choose} team={team}/>}
      {tab==="Tree"&&<div className="net-tree"><h2>Repository tree</h2>
        <p>Browse by topic or select a repository to inspect its connections.</p>
        {!sections.length&&<p>No matching repositories.</p>}
        {sections.map(({group:g,repos})=><details key={g} open style={{"--tone":groups[g].color,"--tint":groups[g].tint} as CSSProperties}>
          <summary><span><Icon name={groups[g].icon} size={19}/>{g}<small>{repos.length}</small></span></summary>
          {repos.map(r=><div key={r.name}><button onClick={()=>setFocus({kind:"repo",name:r.name})} aria-pressed={r.name===current?.name}>
            <strong>{r.name}</strong><span>{r.language}</span>{team&&<em>{r.visibility}</em>}<small>{day(r.pushedAt)}</small></button>
            <button aria-label={"Map "+r.title} title="View connections" onClick={()=>go(r.name)}><Icon name="flow"/></button>
            <a href={r.url} target="_blank" rel="noreferrer" aria-label={r.title+" on GitHub"}><Icon name="arrowUpRight"/></a>
          </div>)}
        </details>)}
      </div>}
      {tab==="Triage"&&team&&<div className="net-tree triage">
        <h2>Release review</h2><p>{synced&&<>GitHub sync · {dateTime(data.checkedAt)}. Reload shows the latest import. The public map checks GitHub live. </>}{data.reviewedAt?"Evidence from "+dateTime(data.reviewedAt)+". Source flags are candidates for review. Passing checks alone do not establish readiness.":"Planning evidence is unavailable. Showing the repositories visible to the configured GitHub account."}</p>
        <div className="net-filters">{["All","blocked","review","unverified","CI failed","Archive review","archived","No review"].map(f=>
          <button key={f} aria-pressed={f===filter} onClick={()=>setFilter(f)}>{f}</button>)}</div>
        <div className="net-table"><table><thead><tr>{["Repository","Review","Checks","Issues","PRs","Flags"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>
          {filtered.map(r=><tr key={r.name}><td><button onClick={()=>setFocus({kind:"repo",name:r.name})}>{r.name}</button></td><td>{r.review?.status??"No review"}</td>
            <td>{r.review?.ci??"Unknown"}</td><td>{r.review?.issues??"?"}</td><td>{r.review?.prs??"?"}</td><td>{r.review?.markers??"?"}</td></tr>)}
        </tbody></table></div>
        <p>{filtered.length} repositories · <a href="https://github.com/orgs/CitrateNetwork/projects" rel="noreferrer" target="_blank">All GitHub projects ↗</a></p>
        <Links list={data.boards} label="Project boards"/>
      </div>}
      {panel&&<Panel key={current?.name||selected} repo={current} group={selected} choose={choose} data={data} close={()=>choose(home)} add={name=>{setPin(name);show("Ideas")}}/>}
    </div>
    {boardOpened&&<div className="net-content" hidden={tab!=="Ideas"}><SketchBoard team={team} repos={data.repos} initialRepo={pin} onInspect={go}/></div>}
  </main>;
}
