import Link from "next/link";
import { Suspense } from "react";
import { Footer } from "@/components/footer";
import { AtlasHeader } from "@/components/atlas-header";
import { Icon } from "@/components/icons";
import { Terrain } from "@/components/terrain";
import { getChainStatus, testnetChainId } from "@/lib/chain-status";

const paths = [
  ["monitor","Set up Core","Install the desktop app, sign in and choose what your agent can do.","/core/getting-started"],
  ["cpu","Run a model","Choose a model for your machine and start a local chat.","/core/models"],
  ["code","Build an app","Connect a TypeScript or Python client to the network.","/sdks/overview"],
  ["layers","Run a node","Start your node in Core and check its peers and sync progress.","/core/run-a-node"],
] as const;

async function TestnetHeight() {
  const status = await getChainStatus();
  return <>
    <i aria-hidden="true" className={status.live ? "live" : ""} />
    Testnet <span> / </span> Chain {status.chainId} <span> / </span>
    {status.live ? "Block " + status.height.toLocaleString("en-US") : "Height unavailable"}
  </>;
}

export default function Home() {
  return <>
    <AtlasHeader/>
    <main className="atlas-home">
      <section className="atlas-hero">
        <div>
          <div className="atlas-kicker"><span className="atlas-dash"/>Network documentation</div>
          <h1>Citrate<br/>Almanac<span>.</span></h1>
          <p>A field guide to the Citrate Network. Run AI on your own hardware, build with the SDKs, and see how the pieces connect.</p>
          <div className="atlas-actions">
            <Link className="atlas-primary" href="/ecosystem"><Icon name="flow" size={19}/>Explore the map<Icon name="arrowRight" size={18}/></Link>
            <Link className="atlas-secondary" href="/start/what-is-citrate"><Icon name="book" size={18}/>Read the docs</Link>
          </div>
        </div>
        <Terrain/>
      </section>
      <div className="atlas-strip">
        <a href="https://explorer.citrate.ai" rel="noreferrer" target="_blank">
          <Suspense fallback={<>Testnet <span> / </span> Chain {testnetChainId}</>}>
            <TestnetHeight/>
          </Suspense>
          <Icon name="arrowUpRight" size={13}/>
        </a>
        <Link href="/search"><Icon name="search"/>Search the Almanac<kbd>⌘ K</kbd></Link>
      </div>
      <section className="atlas-paths">
        <div><h2>Where to start</h2><Link href="/start/primer">Network basics <Icon name="arrowRight"/></Link></div>
        <div className="atlas-cards">
          {paths.map(([icon,title,body,href],i)=><Link href={href} key={href}>
            <div><Icon name={icon} size={26}/><small>0{i+1}</small></div>
            <h3>{title} <Icon name="arrowUpRight" size={17}/></h3><p>{body}</p>
          </Link>)}
        </div>
      </section>
      <section className="atlas-review" aria-labelledby="review-title">
        <div>
          <h2 id="review-title">Before you run a pilot</h2>
          <p>Check how Core handles data, where your agent needs permission and which evidence to collect.</p>
          <Link href="/security/posture">Security overview <Icon name="arrowRight" size={16}/></Link>
        </div>
        <div>
          {[
            ["Which parts of Core use post-quantum cryptography?", "post-quantum"],
            ["How do I test an agent’s permissions?", "ai-governance"],
            ["What should a public agency ask a software vendor?", "government-software"],
            ["Can a school try AI without sharing student records?", "education"],
          ].map(([text,path]) => <Link key={path} href={"/security/" + path}>{text}<Icon name="arrowRight" size={16}/></Link>)}
        </div>
      </section>
      <section className="atlas-index">
        <h2>Quick reference</h2>
        {[["Illustrated Core tour","/core/tour"],["Markdown for agents","/markdown"],["JSON-RPC methods","/chain/rpc"],["Contract addresses","/chain/addresses"],["Identity & sign-in","/sdks/identity"],["Testnet reset","/start/testnet-reset"],["Interactive sandboxes","/sandboxes"]].map(([title,href])=><Link key={href} href={href}>{title}<Icon name="arrowRight"/></Link>)}
      </section>
    </main>
    <Footer/>
  </>;
}
