"use client";

import Link from "next/link";
import {useEffect} from "react";
import {useRouter} from "next/navigation";
import {CitrateMark, Icon} from "./icons";
import {LanguagePicker} from "./language-picker";
import {useTheme, useViewer} from "./providers";

export function AtlasHeader({map=false}:{map?:boolean}) {
  const {theme,toggle}=useTheme();
  const {session,logout}=useViewer();
  const router=useRouter();
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==="k"){
        e.preventDefault();
        router.push("/search");
      }
    };
    document.addEventListener("keydown",key);
    return ()=>document.removeEventListener("keydown",key);
  },[router]);
  return <header className="atlas-header">
    <div>
      <Link href="/" className="atlas-brand" translate="no"><CitrateMark size={33} color="var(--brand-ink)"/>Citrate <i/> <span>Almanac</span></Link>
      <nav aria-label="Main">
        <Link href="/start/what-is-citrate">Docs</Link>
        <Link href="/ecosystem" aria-current={map?"page":undefined}>Ecosystem</Link>
        <Link href="/sandboxes">Sandboxes</Link>
      </nav>
      <div className="atlas-tools">
        <Link title="Search documentation" href="/search" aria-label="Search documentation"><Icon name="search" size={19}/></Link>
        <button onClick={toggle} aria-label="Toggle theme"><Icon name={theme==="light"?"moon":"sun"} size={19}/></button>
        <LanguagePicker/>
        <a className="atlas-git" href="https://github.com/CitrateNetwork" target="_blank" rel="noreferrer">GitHub <Icon name="arrowUpRight"/></a>
        {session.authenticated ? <button className="atlas-sign" onClick={logout}>Sign out</button> :
          <Link className="atlas-sign" href="/ecosystem?view=team" prefetch={false}><Icon name="lock" size={14}/>Team</Link>}
      </div>
    </div>
  </header>;
}
