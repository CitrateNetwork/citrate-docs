import {AtlasHeader} from "@/components/atlas-header";
import {Explorer} from "@/components/ecosystem/explorer";
import {teamLoginAvailable} from "@/lib/auth/employee";
import {teamWorkspace, useTeamWorkspace} from "@/lib/ecosystem/team-workspace";
import {headers} from "next/headers";
import {redirect} from "next/navigation";
import "./map.css";

export const metadata = {title:"Ecosystem map",alternates:{canonical:"/ecosystem"},
  description:"Explore Citrate applications and infrastructure, follow related projects and sketch ideas."};

export default async function Ecosystem({searchParams}:{searchParams:Promise<{view?:string;group?:string;repo?:string}>}){
  const params=await searchParams;
  const h=await headers();
  if (useTeamWorkspace(h.get("host"), params.view)) redirect(teamWorkspace);
  const login=teamLoginAvailable("https://"+h.get("host"),process.env.OIDC_SCOPES||"openid profile wallet kyc offline_access");
  const team=params.view==="team";
  return <div className="map-page">
    <AtlasHeader map/>
    <Explorer key={team?"team":"public"} team={team} login={login} group={params.group} repo={params.repo}/>
  </div>;
}
