import "server-only";
import {get as getBlob} from "@vercel/blob";
import {blobCredentials} from "./blob-credentials";
import {entry} from "./catalog";
import type {Inventory, Repo, LinkItem, Review} from "./model";

const ORG = "CitrateNetwork";
const allowedName = /^[a-zA-Z0-9_.-]{1,100}$/;
type RecordData = Record<string, unknown>;
const object = (v: unknown): v is RecordData => !!v && typeof v === "object" && !Array.isArray(v);
const string = (v: unknown) => typeof v === "string" ? v.slice(0,1000) : null;
const count = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v>=0 ? v : null;
const names = (v: unknown) => Array.isArray(v) ? v.filter((s): s is string => typeof s === "string" && allowedName.test(s)) : [];
function links(v: unknown): LinkItem[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(l => {
    if (!object(l)) return [];
    const title=string(l.title ?? l.label), url=string(l.url);
    if (!title?.trim() || !url || url !== l.url || !url.startsWith("https://github.com/")) return [];
    try {
      const target = new URL(url);
      if (target.origin !== "https://github.com" || target.username || target.password ||
          !/^\/(?:CitrateNetwork\/[a-z0-9_.-]+(?:\/|$)|orgs\/CitrateNetwork\/projects\/\d+(?:\/|$))/i.test(target.pathname) ||
          /-ghsa-/i.test(target.pathname)) return [];
      return [{title,url:target.href}];
    } catch { return []; }
  });
}
function review(r: RecordData): Review {
  return {
    issues:count(r.issues), prs:count(r.prs), markers:count(r.markers), ci:string(r.ci),
    summary:string(r.summary) || "No assessment recorded.", archiveReview:string(r.archiveReview),
    head:string(r.head), localHead:string(r.localHead), pin:string(r.pin),
    plans:links(r.plans), boards:links(r.boards), openIssues:links(r.openIssues), evidence:links(r.evidence),
    status:r.status==="blocked" || r.status==="review" || r.status==="archived" ? r.status : "unverified",
  };
}

// Public requests are anonymous, even when this deployment holds a team token.
// Only the reviewed DTO is returned. Never serialize a raw GitHub response.
export function toRepo(raw:unknown, team:boolean, row?:RecordData):Repo | null {
  if (!object(raw) || !object(raw.owner) || raw.owner.login!==ORG || typeof raw.name!=="string"
    || !allowedName.test(raw.name) || /^\.+$/.test(raw.name) || /-ghsa-/i.test(raw.name)) return null;
  const {name,visibility}=raw;
  if (visibility!=="public" && visibility!=="private" && visibility!=="internal") return null;
  if (raw.private!==(visibility!=="public")) return null;
  const spec=entry(name, names(raw.topics));
  if (!team && (visibility!=="public" || raw.archived!==false || raw.fork!==false || raw.disabled!==false || !spec)) return null;
  const r:Repo = {
    name, title:spec?.[1] ?? name, group:spec?.[0] ?? "Organization",
    visibility, description:spec?.[2] ?? string(row?.description) ?? "", guide:spec?.[3],
    url:"https://github.com/"+ORG+"/"+name, language:string(raw.language),
    pushedAt:string(raw.pushed_at), work:count(raw.open_issues_count), archived:raw.archived===true,
    dependencies:team ? names(row?.dependencies) : spec?.[4] ?? [],
  };
  if (team && row) r.review=review(row);
  return r;
}

async function get(path:string, token?:string, raw=false):Promise<unknown> {
  const response=await fetch("https://api.github.com/"+path, {
    headers:{Accept:raw?"application/vnd.github.raw+json":"application/vnd.github+json",
      "User-Agent":"Citrate-Almanac", ...(token?{Authorization:"Bearer "+token}:{})},
    cache:"no-store", redirect:"error", signal:AbortSignal.timeout(8500),
  });
  if (!response.ok) throw new Error("Source unavailable");
  return response.json();
}

// Data source: the private control plane's reviewed almanac/snapshot.json.
// Credentials and location are server configuration, never query parameters.
async function readSnapshot() {
  const name=process.env.ALMANAC_REVIEW_REPO, token=process.env.ALMANAC_REVIEW_TOKEN;
  if (!name || !allowedName.test(name) || /^\.+$/.test(name) || !token) return null;
  const data=await get("repos/"+ORG+"/"+name+"/contents/almanac/snapshot.json",token,true);
  if (!object(data) || data.source!==ORG || !Array.isArray(data.repos) || typeof data.generatedAt!=="string" || !Number.isFinite(Date.parse(data.generatedAt))) return null;
  return { rows:new Map(data.repos.filter(object).map(row=>[row.name,row])), at:data.generatedAt, boards:links(data.boards) };
}
export async function inventory(team:boolean):Promise<Inventory & {synced?:true}> {
  if (team && process.env.ALMANAC_STORE_MODE) {
    if (process.env.ALMANAC_STORE_MODE !== "private-blob") throw new Error("Unsupported inventory source");
    return readSyncedInventory();
  }
  const token=team ? process.env.ALMANAC_METADATA_TOKEN : undefined;
  if (team && !token) throw new Error("Team metadata unavailable");
  const rows:unknown[]=[];
  for(let page=1; ;page++) {
    if(page>100) throw new Error("Incomplete inventory");
    const result=await get("orgs/"+ORG+"/repos?type="+(team?"all":"public")+"&sort=full_name&per_page=100&page="+page,token);
    if(!Array.isArray(result)) throw new Error("Invalid inventory");
    rows.push(...result);
    if (result.length<100) break;
  }
  const snap=team ? await readSnapshot().catch(()=>null) : null;
  return project(rows,team,snap,new Date().toISOString());
}

function project(rows:unknown[],team:boolean,snap:Awaited<ReturnType<typeof readSnapshot>>,checkedAt:string):Inventory {
  const map=new Map<string,Repo>();
  for(const raw of rows) {
    const repo=toRepo(raw,team,object(raw)?snap?.rows.get(raw.name):undefined);
    if(repo) map.set(repo.name,repo);
  }
  const repos=[...map.values()].sort((a,b)=>a.title.localeCompare(b.title));
  for(const r of repos) r.dependencies=r.dependencies.filter(d=>d!==r.name && map.has(d));
  return {audience:team?"team":"public",checkedAt,reviewedAt:snap?.at??null,repos,boards:snap?.boards??[]};
}

// Data source for employee deployments without direct GitHub credentials. The
// trusted sync process writes a single private object containing the REST roster
// and the reviewed control-plane snapshot. Never infer freshness from a reload.
const inventoryPath = "almanac/v1/github-inventory.json";
const maxBytes = 3 * 1024 * 1024;
const validName = (value:unknown):value is string => typeof value==="string" &&
  allowedName.test(value) && !/^\.+$/.test(value) && !/-ghsa-/i.test(value);
const stamp = (value:unknown):value is string => typeof value==="string" &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value) && Number.isFinite(Date.parse(value));
const validLinks = (value:unknown):boolean => Array.isArray(value) && links(value).length===value.length;

function complete(ok:unknown):asserts ok {
  if (!ok) throw new Error("Incomplete private inventory");
}

async function readSyncedInventory():Promise<Inventory & {synced:true}> {
  const credentials=blobCredentials();
  complete(credentials);
  const result=await getBlob(inventoryPath,{
    access:"private",useCache:false,...credentials,abortSignal:AbortSignal.timeout(8500),
  });
  complete(result?.statusCode===200);
  const reader=result.stream.getReader();
  const decoder=new TextDecoder("utf-8",{fatal:true});
  let bytes=0,body="";
  try {
    for(;;){
      const part=await reader.read();
      if(part.done) break;
      bytes+=part.value.byteLength;
      if(bytes>maxBytes){
        void reader.cancel().catch(()=>{});
        throw new Error("Private inventory too large");
      }
      body+=decoder.decode(part.value,{stream:true});
    }
  } finally {reader.releaseLock()}
  const payload:unknown=JSON.parse(body+decoder.decode());
  complete(object(payload) && payload.source===ORG && stamp(payload.checkedAt) &&
    Array.isArray(payload.repositories) && payload.repositories.length>0);
  const snap=payload.snapshot;
  complete(object(snap) && snap.source===ORG && stamp(snap.generatedAt) &&
    Array.isArray(snap.repos) && snap.repos.length>0 && validLinks(snap.boards));

  const active=new Map<string,string>();
  for (const raw of payload.repositories) {
    complete(object(raw) && validName(raw.name) && !active.has(raw.name.toLowerCase()) &&
      toRepo(raw,true) && typeof raw.archived==="boolean" && typeof raw.fork==="boolean" &&
      typeof raw.disabled==="boolean" && (raw.language===null || typeof raw.language==="string") &&
      (raw.pushed_at===null || stamp(raw.pushed_at)) && count(raw.open_issues_count)!==null &&
      Array.isArray(raw.topics) && raw.topics.every((topic:unknown)=>typeof topic==="string"));
    active.set(raw.name.toLowerCase(),raw.name);
  }

  // Fresh metadata can introduce projects before the next review. In the other
  // direction, a missing reviewed repository can signal a truncated upload or
  // lost read permissions. Manifest-only entries have no GitHub URL.
  const rows=new Map<string,RecordData>();
  const reviewed=new Set<string>();
  for (const item of snap.repos) {
    complete(object(item) && validName(item.name) && !reviewed.has(item.name.toLowerCase()) &&
      ((item.url===null && item.visibility==="unknown" && !active.has(item.name.toLowerCase())) ||
        (item.url==="https://github.com/"+ORG+"/"+item.name && active.get(item.name.toLowerCase())===item.name)) &&
      Array.isArray(item.dependencies) && item.dependencies.every(validName) &&
      typeof item.summary==="string" && !!item.summary.trim() &&
      typeof item.status==="string" && ["blocked","review","unverified","archived"].includes(item.status) &&
      [item.issues,item.prs,item.markers].every(v=>v===null || count(v)!==null) &&
      [item.evidence,item.plans,item.boards,item.openIssues].every(validLinks));
    reviewed.add(item.name.toLowerCase());
    rows.set(item.name,item);
  }
  complete([...active.values()].some(name=>rows.has(name)));
  for(const item of rows.values()){
    complete(names(item.dependencies).every(name=>rows.has(name) && name!==item.name));
  }
  const snapshot={rows,at:snap.generatedAt,boards:links(snap.boards)};
  return {...project(payload.repositories,true,snapshot,payload.checkedAt),synced:true};
}
