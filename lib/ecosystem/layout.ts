import {byGroup, type Group, type Repo} from "./model";

export type Focus = {kind:"home"} | {kind:"group"; group:Group} | {kind:"repo"; name:string};
export type Vertex = {id:string; label:string; hint?:string; x:number; y:number; group?:Group; target:Focus; main?:boolean};
export type Branch = {from:string;to:string; group:Group; directed?:boolean};
export function layoutMap(repos:Repo[],focus:Focus,compact=false) {
  const nodes:Vertex[]=[], edges:Branch[]=[];
  const repo=focus.kind==="repo"?repos.find(r=>r.name===focus.name):undefined;
  const sections=byGroup(repos);
  const group=focus.kind==="group" ? focus.group : undefined;
  const byName=new Map(repos.map(r=>[r.name,r]));
  const leaf=(r:Repo,x:number,y:number)=>nodes.push({
    id:"r:"+r.name,label:r.title,x,y,group:r.group,target:{kind:"repo",name:r.name},
  });
  const main=(label:string,hint:string,g?:Group)=>nodes.push({id:"center",label,hint,x:0,y:0,group:g,target:{kind:"home"},main:true});
  if (repo) {
    main(repo.title,repo.name,repo.group);
    const outgoing=repo.dependencies.flatMap(id=>byName.get(id)??[]);
    const incoming=repos.filter(r=>r.dependencies.includes(repo.name) && !repo.dependencies.includes(r.name));
    [incoming,outgoing].forEach((list,i)=>list.forEach((r,k)=>{
      leaf(r,(i?1:-1)*335,(k-(list.length-1)/2)*68);
      const from=i?"center":"r:"+r.name, to=i?"r:"+r.name:"center";
      edges.push({from,to,group:r.group,directed:true});
      if(i && r.dependencies.includes(repo.name)) edges.push({from:to,to:from,group:r.group,directed:true});
    }));
  } else if(group) {
    const list=repos.filter(r=>r.group===group);
    main(group,list.length+" repositories",group);
    list.forEach((r,i)=>{
      const length=i%2?Math.floor(list.length/2):Math.ceil(list.length/2);
      leaf(r,(i%2?1:-1)*315,(Math.floor(i/2)-(length-1)/2)*76);
      edges.push({from:"center",to:"r:"+r.name,group});
    });
  } else {
    main("Citrate Network",repos.length+" repositories");
    if(compact){
      sections.forEach(({group,repos:list},i)=>{
        const id="g:"+group;
        const row=Math.floor(i/2);
        const y=row<2 ? -205+row*90 : 115+(row-2)*90;
        const x=i===sections.length-1 && i%2===0 ? 0 : i%2===0 ? -113 : 113;
        nodes.push({id,label:group,hint:list.length+" repositories",x,y,group,target:{kind:"group",group}});
        edges.push({from:"center",to:id,group});
      });
      return {nodes,edges};
    }
    const side=(i:number)=>i<Math.ceil(sections.length/2)?-1:1;
    const spans=sections.map(s=>Math.max(145,Math.min(s.repos.length,5)*46+24));
    const totals=[-1,1].map(sign=>sections.reduce((sum,_,i)=>sum+(sign===side(i)?spans[i]:0),0));
    const cursors=totals.map(t=>-t/2);
    sections.forEach(({group,repos:list},i)=>{
      const sign=side(i), col=sign===-1?0:1;
      const y=cursors[col]+spans[i]/2;
      cursors[col]+=spans[i];
      const id="g:"+group,target={kind:"group" as const,group};
      nodes.push({id,label:group,hint:list.length+" repositories",x:sign*264,y,group,target});
      edges.push({from:"center",to:id,group});
      const subset=list.length>5?list.slice(0,4):list;
      const slots=Math.min(list.length,5);
      subset.forEach((r,j)=>{
        leaf(r,sign*495,y+(j-(slots-1)/2)*46);
        edges.push({from:id,to:"r:"+r.name,group});
      });
      if (list.length>5) {
        nodes.push({id:"more:"+group,label:"+"+(list.length-4)+" more",x:sign*495,y:y+92,group,target});
        edges.push({from:id,to:"more:"+group,group});
      }
    });
  }
  return {nodes,edges};
}
