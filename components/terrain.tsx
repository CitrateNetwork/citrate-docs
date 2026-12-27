import Link from "next/link";
import { contour, height, landscape, projectX, route, rows, topics, width } from "@/lib/terrain";
import { Icon } from "./icons";
import { TerrainFrame } from "./terrain-frame";

// Keep the first relief and ordinary topic links usable before the motion
// controller loads and when visitors have disabled JavaScript.
const first = landscape();
const pins = topics.map((p, i) => ({
  ...p, x: Math.round(projectX(p.u,p.v)), y: Math.round(first.pins[i]),
  href: "/ecosystem?group=" + encodeURIComponent(p.path),
}));

export function Terrain() {
  return <TerrainFrame>
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id="hills" x1="0" x2="0.85" y1="0.25" y2="1">
          <stop stopColor="var(--peak)"/><stop offset=".46" stopColor="var(--slope)"/><stop offset="1" stopColor="var(--bg-1)"/>
        </linearGradient>
        <linearGradient id="contours" gradientUnits="userSpaceOnUse" x1="40" x2="610" y1="120" y2="370">
          <stop stopColor="var(--terrain-ink)"/><stop offset="1" stopColor="var(--far-ink,var(--terrain-ink))"/>
        </linearGradient>
        <pattern id="survey" patternUnits="userSpaceOnUse" width="22" height="22">
          <circle cx="1" cy="1" r="1" fill="var(--fg-3)" opacity=".44"/>
        </pattern>
      </defs>
      <rect x="4" y="20" width="650" height="418" fill="url(#survey)"/>
      {[0,1,2,3].map(i=><path key={i} transform={`translate(${i%2?640:15} ${i<2?30:430})`} stroke="var(--fg-3)" d="M-6 0H6 M0 -6V6"/>)}
      <g fill="none" stroke="var(--terrain-ink)" strokeWidth=".9">
        {Array.from({length:5},(_,i)=><path key={i} d={`M17 ${346+i*4}l484 85 135 -173`} opacity={.58-i*.095}/>)}
      </g>
      <a href="/ecosystem" tabIndex={-1} data-surface="" style={{stroke:"url(#contours)", strokeWidth:1.05, strokeLinejoin:"round"}}>
        {Array.from({length:rows},(_,i)=><path key={i} fill="url(#hills)" d={contour(i,first.grid)}/>)}
      </a>
      <path data-route="" d={route(pins.map(p=>p.x+","+p.y))} pointerEvents="none"
        stroke="var(--route)" strokeDasharray="4 5" strokeWidth="1.7" fill="none"/>
      {pins.map(({ label, href, x, y, dx, dy }, i)=>
        <a key={label} href={href} tabIndex={-1} data-pin={i}>
          <g transform={`translate(${x} ${y})`}>
            <path d={`M0 0V${dy}h${dx}`} stroke="var(--route)" fill="none" strokeWidth="1.4"/>
            <circle r="10" fill="var(--bg-2)" stroke="var(--route)" strokeWidth="1.5"/>
            <circle r="5" fill="var(--route)"/>
            <path d="M0 0v1" stroke="transparent" strokeWidth="39" strokeLinecap="round"/>
          </g>
        </a>
      )}
    </svg>
    {pins.map(({ label, href, x, y, dx, dy }, i)=>
      <Link key={label} href={href} data-pin={i} style={{ left:(x+dx)*100/width+"%", top:(y+dy)*100/height+"%" }}>
        {label}<Icon name="arrowUpRight" size={12}/>
      </Link>
    )}
  </TerrainFrame>;
}
