import { FRESHNESS } from "@/content/_generated/freshness";

// A recorded source commit is evidence of what a maintainer reviewed. It
// cannot establish today's branch state, even when a cached distance was zero.
export function FreshnessBadge({slug,revision}:{slug:string;revision?:string}){
  const f=FRESHNESS[slug];
  if(!revision || !/^[a-f\d]{7,40}$/i.test(revision)) return null;
  return <span title={f?.sha===revision && f.headDate ? "Source comparison against "+f.head+" dated "+f.headDate:undefined}>
    Source revision <code>{revision.slice(0,8)}</code>
  </span>;
}
