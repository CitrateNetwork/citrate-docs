"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { BOARD_LIMITS, type Board, type BoardNode } from "@/lib/ecosystem/board";
import { findRepos, groups, type Repo } from "@/lib/ecosystem/model";
import { nextPosition, readSketch, starterSketch, withoutNode } from "@/lib/ecosystem/sketch";
import { SketchCanvas } from "./sketch-canvas";
import { useSketch } from "./use-sketch";
import "./sketch.css";

type Props = { repos: Repo[]; team: boolean; initialRepo?: string; onInspect: (name: string) => void };

export function SketchBoard(props: Props) {
  // Changing audience starts an entirely new session, including editor state.
  return <Workspace key={props.team ? "team" : "personal"} {...props} />;
}

function Workspace({ repos, team, initialRepo, onInspect }: Props) {
  const session = useSketch(team, repos);
  const { board, edit, mode, ready, dirty, saving, conflict, say } = session;
  const [selected, setSelected] = useState<string>();
  const [picker, setPicker] = useState(false);
  const [query, setQuery] = useState("");
  const [fitKey, refit] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const previous = useRef<string | undefined>(undefined);
  const active = board.nodes.find(n => n.id === selected);
  const narrow = typeof window !== "undefined" && window.matchMedia("(max-width: 600px)").matches;
  const starter = !board.nodes.length && starterSketch(repos, board.revision, narrow);
  const full = board.nodes.length >= BOARD_LIMITS.nodes;
  const select = (id?: string) => { setPicker(false); setSelected(id); };

  function add(repo?: Repo) {
    if (repo) {
      const existing = board.nodes.find(n => n.repo === repo.name);
      if (existing) { select(existing.id); refit(i => i + 1); return; }
    }
    if (full) return say("Remove a node to make room for another.");
    const node: BoardNode = {
      id: crypto.randomUUID(), label: repo?.title.slice(0, BOARD_LIMITS.label) || "New idea",
      ...(repo ? { repo: repo.name } : {}), note: "", ...nextPosition(board.nodes, narrow),
    };
    edit({ ...board, nodes: [...board.nodes, node] });
    select(repo ? undefined : node.id);
  }
  useEffect(() => {
    if (!initialRepo) { previous.current = undefined; return; }
    if (!ready || initialRepo === previous.current) return;
    const repo = repos.find(r => r.name === initialRepo);
    if (repo) { previous.current = initialRepo; add(repo); }
  }, [initialRepo, ready, repos]);

  async function restore(file: File) {
    try {
      const next = file.size <= BOARD_LIMITS.bytes + 128 &&
        readSketch(await file.text(), team, repos, board.revision);
      if (!next) return say("Choose a valid board export for this workspace. Personal boards can only include current public repositories.");
      if (board.nodes.length && !window.confirm("Replace the current draft with this file?")) return;
      select();
      edit(next);
      refit(i => i + 1);
    } catch { say("Couldn’t open this file. Choose an exported JSON board."); }
  }
  const status = mode === "memory" ? "In this tab only" : dirty ?
    "Unsaved changes" : team ? "Team · Revision " + board.revision : "Saved on this device";

  if (!ready) return <div className="sk-loading" role="status">
    {mode === "expired" ? <a href="/api/auth/login?almanac=1">Sign in to open the team board →</a> : "Opening board…"}
  </div>;
  return <section className="sk-board" aria-label={team ? "Shared team board" : "Personal idea board"}
    onKeyDown={e => { if (e.key === "Escape") select(); }}>
    <div className="sk-tools">
      <button className="sk-primary" disabled={full} onClick={() => add()}><Icon name="plus"/>Idea</button>
      <button onClick={() => { setQuery(""); setSelected(undefined); setPicker(!picker); }}
        aria-expanded={picker}><Icon name="box"/>Repository</button>
      <span className="sk-status" role="status"><Icon name={team ? "users" : "monitor"} size={14}/>{status}</span>
      <div className="sk-files">
        <input ref={input} type="file" hidden accept=".json,application/json" aria-label="Choose a board file"
          onChange={e => {
            const file = e.target.files?.[0]; e.target.value = "";
            if (file) void restore(file);
          }}/>
        <button title="Import a board" aria-label="Import a board" disabled={saving} onClick={() => input.current?.click()}>
          <FileIcon up/><span>Import</span>
        </button>
        <button title="Export board as JSON" aria-label="Export board as JSON" onClick={session.download}>
          <FileIcon/><span>Export</span>
        </button>
        {(team || mode === "memory") && <button title="Reload board" aria-label="Reload board" disabled={saving}
          onClick={session.reload}><Icon name="refresh"/></button>}
        {team && mode === "shared" && <button className="sk-primary" disabled={saving || !dirty || conflict} onClick={session.save}>
          {saving ? "Saving…" : "Save"}
        </button>}
      </div>
    </div>
    {mode === "memory" && <p className="sk-notice" role="alert">
      {team ? "Shared storage unavailable." : "Device save unavailable."} Changes stay in this tab. Export a copy before leaving.
    </p>}
    {conflict && <p className="sk-notice" role="alert">Someone else saved a new version. Export your changes, then reload the team board.</p>}
    {session.message && <div className="sk-notice" role="alert">{session.message}<button aria-label="Dismiss message" onClick={() => say("")}><Icon name="x"/></button></div>}
    <div className="sk-content">
      {board.nodes.length ? <SketchCanvas repos={repos} board={board} active={active?.id} edit={edit} select={select} fitKey={fitKey}/> :
        <div className="sk-empty">
          <svg width="176" height="90" viewBox="0 0 176 90" aria-hidden>
            <g fill="none" stroke="var(--brand-ink)" strokeWidth="1.5">
              <path d="M47 46H80Q93 46 93 33V32Q93 19 106 19H129M80 46Q93 46 93 59Q93 72 106 72H129"/>
              <rect x="3" y="24" width="44" height="44" rx="11" fill="var(--peak)"/>
              <path d="M17 46H33M25 38V54" strokeWidth="2"/>
              <circle cx="145" cy="19" r="16" fill="var(--bg-2)"/><circle cx="145" cy="19" r="5" fill="var(--accent)"/>
              <rect x="129" y="57" width="44" height="30" rx="7" fill="var(--slope)"/>
              <path d="M139 68H163M139 76H151"/>
            </g>
          </svg>
          <h2>{team ? "Start a team sketch" : "What would you build?"}</h2>
          <p>Add an idea, bring in a repository and connect the two. {team ? "Save to share your work with the team." : "Your draft stays in this browser."}</p>
          <div>
            <button className="sk-primary" onClick={() => add()}><Icon name="plus"/>Add an idea</button>
            {starter && <button onClick={() => edit(starter)}><Icon name="flow"/>Start with {starter.nodes[0].label}</button>}
          </div>
        </div>}
      {picker && <aside className="sk-panel" aria-label="Add a repository">
        <PanelTitle title="Add a repository" close={() => select()}/>
        <input autoFocus aria-label="Find a repository" value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a repository…"/>
        {findRepos(repos, query).length === 0 && <p>No matching repositories.</p>}
        {findRepos(repos, query).map(repo => <button key={repo.name} className="sk-choice" onClick={() => add(repo)}>
          <Icon name={groups[repo.group].icon}/><span>{repo.title}<small>{repo.name}</small></span>
          <Icon name={board.nodes.some(n => n.repo === repo.name) ? "check" : "plus"}/>
        </button>)}
      </aside>}
      {active && <Editor key={active.id} node={active} board={board} edit={edit} close={() => select()}
        inspect={active.repo && repos.some(r => r.name === active.repo) ? () => onInspect(active.repo!) : undefined}/>}
    </div>
  </section>;
}

function PanelTitle({ title, close }: { title: string; close: () => void }) {
  return <div className="sk-heading"><h3>{title}</h3>
    <button aria-label="Close editor" title="Close" onClick={close}><Icon name="x" size={19}/></button>
  </div>;
}

function Editor({ node, board, edit, close, inspect }: {
  node: BoardNode; board: Board; edit: (board: Board) => void; close: () => void; inspect?: () => void;
}) {
  const [label, setLabel] = useState(node.label);
  const [target, setTarget] = useState("");
  const [relation, setRelation] = useState("");
  const possible = board.nodes.filter(n => n.id !== node.id && !board.edges.some(e => e.from === node.id && e.to === n.id));
  const update = (fields: Partial<BoardNode>) => edit({ ...board, nodes: board.nodes.map(n => n.id === node.id ? { ...n, ...fields } : n) });
  return <aside className="sk-panel" aria-label="Edit node">
    <PanelTitle title={node.repo ? "Repository" : "Idea"} close={close}/>
    {inspect && <button className="sk-inspect" onClick={inspect}>{node.repo} <Icon name="arrowUpRight"/></button>}
    <label>Title<input maxLength={BOARD_LIMITS.label} value={label} autoFocus={!node.repo && label === "New idea"}
      onFocus={e => e.currentTarget.select()} onBlur={() => setLabel(node.label)}
      onChange={e => { setLabel(e.target.value); if (e.target.value.trim()) update({ label: e.target.value }); }}/></label>
    <label>Notes<textarea rows={3} placeholder="What needs to happen?" maxLength={BOARD_LIMITS.note} value={node.note}
      onChange={e => update({ note: e.target.value })}/></label>
    <h4>Connections</h4>
    {board.edges.map((edge, i) => {
      if (edge.to !== node.id && edge.from !== node.id) return null;
      const outgoing = edge.from === node.id;
      const other = board.nodes.find(n => n.id === (outgoing ? edge.to : edge.from))!;
      return <div className="sk-edge" key={edge.from + ">" + edge.to}>
        <span>{outgoing ? "To " : "From "}{other.label}</span>
        <button aria-label={"Remove connection with " + other.label} onClick={() => edit({ ...board, edges: board.edges.filter(e => e !== edge) })}><Icon name="x"/></button>
        <input aria-label={"Connection label with " + other.label} value={edge.label} placeholder="Label this connection" maxLength={BOARD_LIMITS.edgeLabel}
          onChange={e => edit({ ...board, edges: board.edges.map((item, j) => j === i ? { ...edge, label: e.target.value } : item) })}/>
      </div>;
    })}
    {board.nodes.length === 1 && <p>Add another idea or repository to create a connection.</p>}
    {!!possible.length && board.edges.length < BOARD_LIMITS.edges && <form onSubmit={e => {
      e.preventDefault();
      if (!possible.some(n => n.id === target)) return;
      edit({ ...board, edges: [...board.edges, { from: node.id, to: target, label: relation.trim() }] });
      setRelation(""); setTarget("");
    }}>
      <select aria-label="Connect to" value={target} onChange={e => setTarget(e.target.value)}>
        <option value="">Connect to…</option>
        {possible.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
      </select>
      <input aria-label="New connection label" placeholder="Relationship (optional)" value={relation}
        maxLength={BOARD_LIMITS.edgeLabel} onChange={e => setRelation(e.target.value)}/>
      <button disabled={!target} type="submit"><Icon name="link"/>Connect</button>
    </form>}
    <div className="sk-end">
      <button onClick={() => {
        if (window.confirm("Remove this node and its connections from the board?")) {
          edit(withoutNode(board, node.id)); close();
        }
      }}>Remove node</button>
      <button className="sk-primary" onClick={close}>Done</button>
    </div>
  </aside>;
}

function FileIcon({ up = false }: { up?: boolean }) {
  return <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
    <path d="M4 16v4h16v-4M12 3v12"/><path d={up ? "m7 8 5-5 5 5" : "m7 10 5 5 5-5"}/>
  </svg>;
}
