"use client";
import {useMemo,useRef,useState,useEffect,type CSSProperties,type PointerEvent} from "react";
import {CitrateMark, Icon} from "../icons";
import {groups,type Repo} from "@/lib/ecosystem/model";
import {layoutMap,type Focus} from "@/lib/ecosystem/layout";

type Point={x:number;y:number};
type Drag={id?:string; start:Point;initial:Point; pointer:number};
export function NetworkMap({repos,focus,choose,team}:{repos:Repo[];focus:Focus;choose:(v:Focus)=>void;team:boolean}) {

  const [offset,setOffset]=useState({x:0,y:0});
  const [positions,move]=useState<Map<string,Point>>(new Map());
  const [zoom,setZoom]=useState(1);
  const [size,resize]=useState({w:1200,h:700});
  const compact=size.w<660 && focus.kind==="home";
  const {nodes,edges}=useMemo(()=>layoutMap(repos,focus,compact),[repos,focus,compact]);
  const host=useRef<HTMLDivElement>(null),drag=useRef<Drag|null>(null),moved=useRef(false);
  const points=new Map(nodes.map(n=>[n.id,positions.get(n.id)??n]));
  const width=Math.max(...nodes.map(p=>Math.abs(p.x)+115))*2;
  const height=Math.max(...nodes.map(p=>Math.abs(p.y)+42))*2;
  const fit=Math.min(1.18,(size.w-30)/width,(size.h-100)/height);
  const scale=Math.max(.01,Math.min(2.8,Math.max(size.w<660?.64:.46,fit)*zoom));
  useEffect(()=>{
    const obs=new ResizeObserver(([e])=>resize({w:e.contentRect.width,h:e.contentRect.height}));
    obs.observe(host.current!);
    return ()=>obs.disconnect();
  },[]);
  function start(e:PointerEvent<HTMLDivElement>) {
    if (e.button!==0) return;
    const el=(e.target as HTMLElement).closest<HTMLElement>("[data-node]");
    const id=el?.dataset.node;
    moved.current=false;
    drag.current={id,pointer:e.pointerId,start:{x:e.clientX,y:e.clientY},initial:id?points.get(id)!:offset};
    (el??e.currentTarget).setPointerCapture(e.pointerId);
  }
  function pan(e:PointerEvent<HTMLDivElement>){
    const d=drag.current;
    if(!d || d.pointer!==e.pointerId) return;
    const x=e.clientX-d.start.x,y=e.clientY-d.start.y;
    if(!moved.current && Math.abs(x)+Math.abs(y)<5) return;
    moved.current=true;
    if(d.id) move(new Map(positions).set(d.id,{x:d.initial.x+x/scale,y:d.initial.y+y/scale}));
    else setOffset({x:d.initial.x+x,y:d.initial.y+y});
  }
  function reset() {
    const ps=[...points.values()];
    const xs=ps.map(p=>p.x),ys=ps.map(p=>p.y);
    const xMin=Math.min(...xs),xMax=Math.max(...xs),yMin=Math.min(...ys),yMax=Math.max(...ys);
    const k=Math.max(.01,Math.min(1.18,(size.w-30)/(xMax-xMin+230),(size.h-100)/(yMax-yMin+84)));
    setOffset({x:-(xMin+xMax)*k/2,y:-(yMin+yMax)*k/2});
    setZoom(k/Math.max(size.w<660?.64:.46,fit));
  }
  return <div className="net-map" ref={host}>
    <div className="net-drag" onPointerDown={start} onPointerMove={pan} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}
      onWheel={e=>{if(!e.ctrlKey && !e.metaKey) setZoom(z=>Math.max(.16,Math.min(6,z*Math.exp(-e.deltaY*.0016))))}}>
      <div className="net-plane" style={{transform:"translate("+offset.x+"px,"+offset.y+"px) scale("+scale+")"}}>
        <svg aria-hidden width="1" height="1" style={{overflow:"visible",position:"absolute"}}>
          <defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--fg-2)"/></marker></defs>
          {edges.map(({from,to,group,directed})=>{
            const a=points.get(from)!,b=points.get(to)!;
            const end=b.x-(directed?Math.sign(b.x-a.x)*(to==="center"?110:92):0), mid=(a.x+end)/2;
            return <path key={from+"→"+to} d={`M${a.x} ${a.y} C${mid} ${a.y} ${mid} ${b.y} ${end} ${b.y}`}
              fill="none" stroke={groups[group].color} strokeOpacity=".69" strokeWidth={from==="center"?2.8:1.75} markerEnd={directed?"url(#arrow)":undefined}/>;
          })}
        </svg>
        {nodes.map(n=>{
          const p=points.get(n.id)!,g=n.group?groups[n.group]:undefined;
          return <button key={n.id} data-node={n.id} title={n.main?"Back to overview":n.label}
            onClick={e=>{if(!moved.current || !e.detail)choose(n.target)}}
            className={"net-node "+(n.main?"net-center":n.hint?"net-group":"net-leaf")}
            style={{left:p.x,top:p.y,"--tone":g?.color,"--tint":g?.tint} as CSSProperties}>
            {n.main?<CitrateMark size={32} color="#beed5d"/>:n.hint?<Icon name={g!.icon} size={21}/>:<i/>}
            <span>{n.label}{n.hint&&<small>{n.hint}</small>}</span>
          </button>;
        })}
      </div>
    </div>
    <div className="net-hint">{focus.kind==="repo"?(team?"Arrows point to declared dependencies":"Arrows show related reading paths"):"Select to explore · Drag to rearrange"}</div>
    <div className="net-controls">
      <button aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.16,z/1.22))}><Icon name="minus"/></button>
      <output>{Math.round(scale*100)}%</output>
      <button aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(6,z*1.22))}><Icon name="plus"/></button>
      <button aria-label="Fit map" title="Fit map" onClick={reset}><Icon name="fit"/></button>
      <button aria-label="Reset layout" title="Reset layout" onClick={()=>{move(new Map());setZoom(1);setOffset({x:0,y:0})}}><Icon name="refresh"/></button>
    </div>
  </div>;
}
