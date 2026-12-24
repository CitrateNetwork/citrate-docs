import type {Doc} from "@/prototype/fixtures/types";

// Search only generated public prose. Never index a gated body, title or snippet,
// even when the current viewer holds a short-lived grant.
export function searchDocs(docs:Doc[],query:string) {
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0,12);
  return docs.flatMap(doc=>{
    if(doc.tier!=="public" || !["authored","linked","transcluded"].includes(doc.sourceKind) ||
      doc.orgId != null || doc.disclosureRequired || doc.disclosureId != null || doc.embargoUntil != null || !doc.body) return [];
    const title=doc.title.toLowerCase();
    const text=doc.body.replace(/!?\[([^\]]*)\]\([^)]+\)/g,"$1").replace(/[#*`>_|]+/g," ").replace(/\s+/g," ").trim();
    const haystack=text.toLowerCase();
    const key=title+" "+doc.slug+" "+(doc.byline||"").toLowerCase()+" "+haystack;
    if(!words.every(w=>key.includes(w))) return [];
    const score=words.reduce((n,w)=>n+(title.includes(w)?5:0)+(doc.slug.includes(w)?2:0),0);
    const start=Math.max(0,haystack.indexOf(words[0]||"")-54);
    const snippet=(start?"…":"")+text.slice(start,start+163)+(text.length>start+163?"…":"");
    return [{slug:doc.slug,title:doc.title,snippet,score}];
  }).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title));
}
