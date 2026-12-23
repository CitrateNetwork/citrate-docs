"use client";

import { useEffect, useRef, useState } from "react";
import { BOARD_LIMITS, emptyBoard, isBoard, type Board } from "@/lib/ecosystem/board";
import { readSketch, sketchFile } from "@/lib/ecosystem/sketch";
import type { Repo } from "@/lib/ecosystem/model";

const KEY = "citrate.almanac.personal.v1";
const ENDPOINT = "/api/ecosystem/board";
type Mode = "loading" | "personal" | "shared" | "memory" | "expired";

export function useSketch(team: boolean, repos: Repo[]) {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [saved, setSaved] = useState(board);
  const [mode, setMode] = useState<Mode>("loading");
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [message, say] = useState("");
  const [load, setLoad] = useState(0);
  const initialRepos = useRef(repos);
  const dirty = board !== saved;
  const ready = mode !== "loading" && mode !== "expired";

  useEffect(() => {
    const controller = new AbortController();
    const open = async () => {
      setMode("loading");
      say("");
      let next: Board;
      try {
        if (team) {
          const response = await fetch(ENDPOINT, {
            cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
          });
          if (controller.signal.aborted) return;
          if (response.status === 401 || response.status === 403) {
            setMode("expired");
            return;
          }
          if (!response.ok) throw new Error();
          const data: unknown = await response.json();
          if (!isBoard(data)) throw new Error();
          next = data;
        } else {
          const raw = localStorage.getItem(KEY);
          const previous = raw === null ? emptyBoard() : readSketch(raw, false, initialRepos.current, 0);
          if (!previous) throw new Error();
          next = previous;
        }
        if (controller.signal.aborted) return;
        setBoard(next);
        setSaved(next);
        setConflict(false);
        setMode(team ? "shared" : "personal");
      } catch {
        // An unavailable team board must never fall back to the personal key.
        // Preserve unsaved work if a reload fails.
        if (!controller.signal.aborted) setMode("memory");
      }
    };
    void open();
    return () => controller.abort();
  }, [team, load]);

  useEffect(() => {
    if (!dirty || team || mode !== "personal") return;
    try {
      localStorage.setItem(KEY, sketchFile(board, false));
      setSaved(board);
    } catch {
      setMode("memory");
    }
  }, [board, dirty, mode, team]);

  useEffect(() => {
    if (!dirty) return;
    const leave = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = true; };
    const follow = (e: MouseEvent) => {
      const anchor = e.target instanceof Element && e.target.closest("a");
      if (!anchor || anchor.target || anchor.download || anchor.href.startsWith("blob:") ||
        e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (!window.confirm("Leave this page and discard unsaved board changes?")) {
        e.stopPropagation();
        e.preventDefault();
      } else {
        window.removeEventListener("beforeunload", leave);
      }
    };
    window.addEventListener("beforeunload", leave);
    document.addEventListener("click", follow, true);
    return () => {
      window.removeEventListener("beforeunload", leave);
      document.removeEventListener("click", follow, true);
    };
  }, [dirty]);

  function edit(next: Board) {
    if (!ready) return;
    if (!isBoard(next)) return say("Check the labels, positions and connections.");
    if (new TextEncoder().encode(JSON.stringify(next)).length > BOARD_LIMITS.bytes) {
      return say("This board is full. Shorten a note or remove a node.");
    }
    setBoard(next);
    say("");
  }

  function reload() {
    if (saving || (dirty && !window.confirm("Discard your unsaved changes and reload the board?"))) return;
    setLoad(i => i + 1);
  }

  async function save() {
    if (mode !== "shared" || !team || saving || !dirty || conflict) return;
    setSaving(true);
    say("");
    try {
      const response = await fetch(ENDPOINT, {
        method: "PUT", cache: "no-store", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(board), signal: AbortSignal.timeout(15000),
      });
      if (response.status === 409) return setConflict(true);
      if (response.status === 401 || response.status === 403) return say("Sign in again to save. Export this draft before leaving.");
      if (response.status === 429) return say("Too many saves. Wait a minute and try again.");
      if (response.status === 413) return say("This board is too large to save. Shorten a note or remove a node.");
      if (!response.ok) throw new Error();
      const result: unknown = await response.json();
      if (!isBoard(result) || result.revision !== board.revision + 1) throw new Error();
      setSaved(result);
      // Keep edits made while the request was in flight, with the new base revision.
      setBoard(current => current === board ? result : { ...current, revision: result.revision });
    } catch {
      say("Save unconfirmed. Export a copy or try saving again.");
    } finally {
      setSaving(false);
    }
  }

  function download() {
    if (team && !window.confirm("Download a private team board? Keep this copy within the team.")) return;
    const link = document.createElement("a");
    link.download = "citrate-" + (team ? "team-private" : "personal") + "-board.json";
    link.href = URL.createObjectURL(new Blob([sketchFile(board, team)], { type: "application/json" }));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return { board, edit, ready, dirty, saving, save, reload, download, mode, message, say, conflict };
}
