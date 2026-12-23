"use client";

import {useMemo,useState} from "react";
import Link from "next/link";
import {CONTENT_DOCS} from "@/content/_generated/content";
import {searchDocs} from "@/lib/content/search";

export default function SearchPage(){
  const [query,setQuery]=useState("");
  const results=useMemo(()=>searchDocs(Object.values(CONTENT_DOCS),query),[query]);
  return <div className="doc-search">
    <h1>Search the Almanac</h1>
    <input type="search" autoFocus aria-label="Search documentation" value={query} placeholder="Try “local model” or “run a node”" onChange={e=>setQuery(e.target.value)}/>
    <p role="status">{results.length} public {results.length===1?"guide":"guides"}{!results.length?". Try fewer words.":""}</p>
    {results.map(r=><Link key={r.slug} href={r.slug}><small>{r.slug}</small><h2>{r.title}</h2><p>{r.snippet}</p></Link>)}
  </div>;
}
