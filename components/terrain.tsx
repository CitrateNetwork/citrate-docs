import Link from "next/link";
import {Icon} from "./icons";

// A cross-section drawing, with the waypoints pinned to the same height
// function as the contour lines. The drawing is a navigation aid, not telemetry.
function point(u:number,v:number) {
  const hill=(x:number,y:number,w:number,h:number,z:number)=>
    z*Math.exp(-(((u-x)/w)**2+((v-y)/h)**2));
  const lift=hill(.52,.34,.16,.23,190)+hill(.28,.57,.17,.2,107)+
    hill(.80,.42,.12,.23,98)+hill(.62,.76,.18,.13,70)+hill(.07,.29,.12,.18,38);
  const ripple=1+.035*Math.sin(22*u+11*v)+.025*Math.cos(37*u-17*v);
  return [Math.round(152+484*u-135*v),Math.round(172+85*u+173*v-lift*ripple)];
}
const pins=[
  {label:"Compute",path:"Compute & AI",u:.51,v:.33,dx:10,dy:-36},
  {label:"Agents",path:"Agents",u:.26,v:.54,dx:-107,dy:-34},
  {label:"Network",path:"Network",u:.81,v:.41,dx:16,dy:-38},
  {label:"Apps",path:"Applications",u:.60,v:.75,dx:28,dy:37},
];
export function Terrain() {
  return <figure className="terrain" aria-label="Explore the network by topic">
    <svg viewBox="0 0 660 460" aria-hidden="true">
      <defs>
        <linearGradient id="hills" x1="0" x2="0.85" y1="0.25" y2="1">
          <stop stopColor="var(--peak)"/><stop offset=".46" stopColor="var(--slope)"/><stop offset="1" stopColor="var(--bg-1)"/>
        </linearGradient>
        <pattern id="survey" patternUnits="userSpaceOnUse" width="22" height="22">
          <circle cx="1" cy="1" r="1" fill="var(--fg-3)" opacity=".44"/>
        </pattern>
      </defs>
      <rect x="4" y="20" width="650" height="418" fill="url(#survey)"/>
      {[0,1,2,3].map(i=><path key={i} transform={'translate('+(i%2?640:15)+' '+(i<2?30:430)+')'} stroke="var(--fg-3)" d="M-6 0H6 M0 -6V6"/>)}
      <g fill="none" stroke="var(--terrain-ink)" strokeWidth=".9">
        {Array.from({length:5},(_,i)=><path key={i} d={'M17 '+(346+i*4)+'l484 85 135 -173'} opacity={.58-i*.095}/>)}
      </g>
      <g stroke="var(--terrain-ink)" strokeWidth="1.05" strokeLinejoin="round">
        {Array.from({length:68},(_,i)=>{
          const v=i/67;
          const row=Array.from({length:94},(_,j)=>point(j/93,v).join(","));
          return <path key={i} fill="url(#hills)" d={"M"+row.join(" ")+" l0 9 -484 -85Z"}/>;
        })}
      </g>
      <path d={'M'+pins.slice(1,2).concat(pins[0],pins[2],pins[3],pins[1]).map(p=>point(p.u,p.v).join(",")).join(" L")}
        stroke="var(--route)" strokeDasharray="4 5" strokeWidth="1.7" fill="none"/>
      {pins.map(p=>{
        const [x,y]=point(p.u,p.v);
        return <g key={p.label} transform={'translate('+x+' '+y+')'}>
          <path d={'M0 0V'+p.dy+'h'+p.dx} stroke="var(--route)" fill="none" strokeWidth="1.4"/>
          <circle r="10" fill="var(--bg-2)" stroke="var(--route)" strokeWidth="1.5"/><circle r="5" fill="var(--route)"/>
        </g>;
      })}
    </svg>
    {pins.map(p=>{
      const [x,y]=point(p.u,p.v);
      return <Link key={p.label} href={"/ecosystem?group="+encodeURIComponent(p.path)} style={{left:(x+p.dx)*100/660+"%",top:(y+p.dy)*100/460+"%"}}>
        {p.label}<Icon name="arrowUpRight" size={12}/>
      </Link>;
    })}
  </figure>;
}
