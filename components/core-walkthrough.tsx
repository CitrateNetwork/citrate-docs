"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import tour from "@/lib/content/core-tour.json";

const steps: Record<string, [string, string][]> = {
  wallet: [["Check", "Confirm the available balance."], ["Review & sign", "Match the full address, account, amount and fee payer."], ["Activity", "Check the result before trying again."]],
  membership: [["Sign in", "Use the identity you intend to keep."], ["Verify", "Check payment and identity for a member token."], ["Link", "Review the member account before approving."]],
  "recovery-guardians": [["Choose", "Ask people you trust."], ["Confirm", "Check each address directly with its owner."], ["Review setup", "Verify the number of approvals needed to recover."]],
  safety: [["Pause", "Read the requested action."], ["Compare", "Check the account, destination and amount."], ["Decide", "Decline if anything differs."]],
  approvals: [["Identify", "Which agent is asking?"], ["Inspect", "Which files, tools or accounts can it use?"], ["Decide", "Allow once or deny the request."]],
  "node-mcp": [["Connect", "Use a client on this computer."], ["Read", "Check node status first."], ["Review", "Inspect requests in Core."]],
  updates: [["Prepare", "Save your work."], ["Update", "Let Core verify the download."], ["Check", "Reopen Core and check the version."]],
  skills: [["Task", "Describe a repeatable request."], ["Checks", "Add one phrase per line."], ["Review", "Inspect the answer before accepting a skill."]],
  "agent-sandbox": [["Limit access", "Choose a disposable folder."], ["Try a change", "Read the command and its working directory."], ["Verify", "Compare the files before and after."]],
};
const related: Record<string, string> = {
  install: "welcome", "getting-started": "sign-in", permissions: "control-levels",
  agents: "hermes-chat", hermes: "hermes-chat", personas: "setup-checklist", settings: "github-and-services",
  models: "hugging-face", groups: "group-invite", "fleet-wizard": "link-machine",
  "run-a-node": "node-status", "for-agents": "node-activity", troubleshooting: "node-services",
  releases: "open-round", tour: "welcome", overview: "welcome",
};

export function CoreWalkthrough({ slug }: { slug: string }) {
  const page = slug.slice("/core/".length);
  const initial = tour.findIndex(c => c.stills.some(image => image.src === related[page]));
  const [chapter, choose] = useState(Math.max(0, initial));
  const [opened, setOpened] = useState(page === "overview");
  const player = useRef<HTMLDivElement>(null);
  function changeChapter(index: number) {
    choose(index);
    if (player.current && player.current.getBoundingClientRect().top < 64) {
      player.current.scrollIntoView({ block: "start" });
    }
  }
  const item = tour[chapter];
  if (steps[page]) return <ol className="core-flow" aria-label="Steps at a glance">
    {steps[page].map(([label, detail], i) => <li key={label}><span>0{i + 1}</span><strong>{label}</strong>{detail}</li>)}
  </ol>;
  if (initial < 0) return null;
  const root = "/images/core/0.6.8/";
  const full = page === "overview" || page === "tour";
  return <details className="core-tour" open={opened} onToggle={e => setOpened(e.currentTarget.open)}>
    <summary>{full ? "Watch the Core 0.6.8 video walkthrough" : "Watch in Core 0.6.8 · " + tour[initial].title}</summary>
    {opened && <div className="core-player" ref={player}>
      <div className="core-picker">
        <label>Chapter
          <select value={chapter} onChange={e => choose(Number(e.target.value))}>
            {tour.map((c, i) => <option key={c.clip} value={i}>{i+1} · {c.title}</option>)}
          </select>
        </label>
        <span>0.6.8 · {item.platform}</span>
      </div>
      <video key={item.clip} controls playsInline preload="none" poster={root+item.stills[0].src+".webp"}
        src={"/media/core/0.6.8/"+item.clip} aria-label={item.title + " · silent demonstration"} aria-describedby="clip-description"/>
      <p id="clip-description" aria-live="polite">{item.description}</p>
      <div className="core-screens" aria-label="Full-size screenshots">
        {item.stills.map(s => <a key={s.src} href={root+s.src+".webp"} target="_blank" rel="noreferrer">
          {s.title} ↗</a>)}
      </div>
      <div className="core-transport">
        <button type="button" disabled={!chapter} onClick={() => changeChapter(chapter-1)}>← Previous</button>
        <Link href={item.guide}>Read guide</Link>
        <button type="button" disabled={chapter === tour.length-1} onClick={() => changeChapter(chapter+1)}>Next →</button>
      </div>
    </div>}
  </details>;
}
