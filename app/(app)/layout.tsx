"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { TopBar } from "@/components/topbar";
import { Sidebar } from "@/components/sidebar";
import { AskDrawer } from "@/components/ask-drawer";
import { Footer } from "@/components/footer";

/** The app chrome (DESIGN_BRIEF §4): topbar · sidebar · content · Ask drawer. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [askOpen, setAskOpen] = useState(false);
  const [menu,setMenu]=useState(false);
  const path=usePathname();
  const body=React.useRef<HTMLElement>(null);
  React.useEffect(()=>{
    setMenu(false);
    if (!window.location.hash) body.current?.scrollTo(0,0);
    const dismiss=(e:KeyboardEvent)=>{if(e.key==="Escape")setMenu(false)};
    document.addEventListener("keydown",dismiss);
    return ()=>document.removeEventListener("keydown",dismiss);
  },[path]);
  return (
    <div className="flex h-screen flex-col">
      <TopBar onMenu={()=>setMenu(!menu)} onToggleAsk={() => setAskOpen((o) => !o)} />
      <div className="relative flex min-h-0 flex-1">
        {menu&&<><button aria-label="Close navigation" className="absolute inset-0 z-30 bg-black/20 md:hidden" onClick={()=>setMenu(false)}/>
          <div className="absolute inset-y-0 left-0 z-40 w-72 bg-[var(--bg-1)] md:hidden" onClick={e=>{if((e.target as Element).closest("a"))setMenu(false)}}><Sidebar/></div></>}
        <div className="reader-left hidden w-64 shrink-0 border-r bg-[var(--color-canvas)] md:block">
          <Sidebar />
        </div>
        <main ref={body} className="min-w-0 flex-1 overflow-y-auto">
          <div className="flex min-h-full flex-col">
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
        </main>
        <AskDrawer open={askOpen} onClose={() => setAskOpen(false)} />
      </div>
    </div>
  );
}
