import {employeeAccess} from "@/lib/auth/employee";
import {inventory} from "@/lib/ecosystem/github";
import {enforceRateLimitShared} from "@/lib/security/rate-limit";

// Sources: anonymous GitHub organization metadata or, only after Citrate
// Identity verification, restricted GitHub metadata and planning evidence from
// the configured private sync store or the direct GitHub reader.
export const dynamic = "force-dynamic";
const reply=(value:unknown,status=200)=>Response.json(value,{status,headers:{
  "Cache-Control":"private, no-store, max-age=0","Vary":"Cookie","X-Robots-Tag":"noindex",
}});
export async function GET(req:Request) {
  const view=new URL(req.url).searchParams.get("view") ?? "public";
  if(view!=="team" && view!=="public") return reply({error:"unknown_view"},400);
  const limited=await enforceRateLimitShared(req,"ecosystem-"+view,{limit:30,windowMs:60_000});
  if(limited) return limited;
  try {
    if(view==="team") {
      const access=await employeeAccess();
      if(access!=="granted") return reply({error:access},access==="anonymous"?401:403);
    }
    return reply(await inventory(view==="team"));
  } catch {
    return reply({error:"unavailable"},503);
  }
}
