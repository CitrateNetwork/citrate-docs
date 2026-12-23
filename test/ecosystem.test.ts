import {beforeEach,afterEach,expect,it,describe,vi} from "vitest";
import {inventory,toRepo} from "@/lib/ecosystem/github";
import {layoutMap} from "@/lib/ecosystem/layout";
import {byGroup,findRepos,groups} from "@/lib/ecosystem/model";
import {GET} from "@/app/api/ecosystem/route";
import {employeeAccess} from "@/lib/auth/employee";
import {searchDocs} from "@/lib/content/search";
import {CONTENT_DOCS} from "@/content/_generated/content";
vi.mock("@/lib/auth/employee",()=>({employeeAccess:vi.fn()}));
const raw={name:"citrate-core",owner:{login:"CitrateNetwork"},description:"not for display",
  private:false,visibility:"public",archived:false,disabled:false,fork:false};
const responses=vi.fn();
beforeEach(()=>{
  vi.stubGlobal("fetch",responses);
  vi.stubEnv("ALMANAC_METADATA_TOKEN","team-only");
  vi.stubEnv("ALMANAC_REVIEW_REPO","review");
  vi.stubEnv("ALMANAC_REVIEW_TOKEN","read-only");
  vi.stubEnv("UPSTASH_REDIS_REST_URL","");
});
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();vi.resetAllMocks()});
const endpoint=(view:string)=>GET(new Request("https://docs.citrate.ai/api/ecosystem?view="+view));
describe("A2 anonymous organization boundary",()=>{
  it.each([{owner:{}},{owner:{login:"Elsewhere"}},{private:true},{visibility:"private"},{visibility:"internal"},
    {visibility:null},{private:undefined},{fork:true},{archived:true},{disabled:true},{disabled:undefined},{name:"unclassified"},
    {name:"../repo",topics:["citrate-app"]},{name:"repo-ghsa-xyz",topics:["citrate-app"]}])("omits unsafe input %o",extra=>{
    expect(toRepo({...raw,...extra},false)).toBeNull();
  });
  it("discovers new tagged applications without code changes",()=>{
    const repo=toRepo({...raw,name:"future",topics:["citrate-app"]},false);
    expect(repo).toMatchObject({group:"Applications",name:"future",url:"https://github.com/CitrateNetwork/future"});
    expect(toRepo({...raw,name:"future",topics:["citrate-infrastructure"]},false)?.group).toBe("Network");
  });
  it("paginates without any team header, narrows fields, deduplicates, and removes hidden edges",async()=>{
    responses.mockResolvedValueOnce(Response.json(Array(100).fill(raw))).mockResolvedValueOnce(Response.json([
      {...raw,name:"citrate-identity"}, {...raw,name:"citrate-chain",private:true,visibility:"private"},
    ]));
    const out=await endpoint("public"), data=await out.json();
    expect(out.headers.get("Cache-Control")).toContain("no-store");
    expect(data.repos).toHaveLength(2);
    expect(data.repos[0].dependencies).toEqual(["citrate-identity"]);
    expect(JSON.stringify(data)).not.toMatch(/team-only|not for display|citrate-chain|read-only|openIssues/);
    expect(responses.mock.calls[1][0]).toContain("page=2");
    for(const [path,args] of responses.mock.calls){
      expect(path).toContain("orgs/CitrateNetwork/repos?type=public");
      expect(args.headers.Authorization).toBeUndefined();
      expect(args.redirect).toBe("error");
    }
  });
  it("refuses an incomplete or unavailable result",async()=>{
    responses.mockResolvedValueOnce(Response.json(Array(100).fill(raw))).mockResolvedValueOnce(new Response(null,{status:403}));
    expect((await endpoint("public")).status).toBe(503);
    expect((await endpoint("hidden")).status).toBe(400);
  });
});
describe("A3 authorization before data access",()=>{
  it.each([["anonymous",401],["denied",403]] as const)("rejects %s before a read",async (access,code)=>{
    vi.mocked(employeeAccess).mockResolvedValue(access);
    const out=await endpoint("team");
    expect(out.status).toBe(code);
    expect(out.headers.get("cache-control")).toContain("no-store");
    expect(responses).not.toHaveBeenCalled();
  });
  it("cannot read private metadata when unconfigured",async()=>{
    vi.stubEnv("ALMANAC_METADATA_TOKEN","");
    vi.mocked(employeeAccess).mockResolvedValue("granted");
    expect((await endpoint("team")).status).toBe(503);
    expect(responses).not.toHaveBeenCalled();
  });
  it("constrains approved evidence to current repositories and organization URLs",async()=>{
    vi.mocked(employeeAccess).mockResolvedValue("granted");
    responses.mockResolvedValueOnce(Response.json([{...raw,name:"future",private:true,visibility:"private"},raw]))
      .mockResolvedValueOnce(Response.json({source:"CitrateNetwork",generatedAt:"2026-12-22T01:00:00Z",
        repos:[{name:"future",dependencies:["gone","citrate-core"],status:"review",markers:0,
          openIssues:[{title:"bad",url:"javascript:void(1)"},{title:"good",url:"https://github.com/CitrateNetwork/future/issues/1"}]},
          {name:"gone",summary:"removed"}]}));
    const out=await endpoint("team");
    expect(out.status).toBe(200);
    const result=await out.json();
    expect(result.repos[1].review.openIssues).toHaveLength(1);
    expect(result.repos[1].dependencies).toEqual(["citrate-core"]);
    expect(JSON.stringify(result)).not.toMatch(/gone|javascript|removed|not for display/);
    expect(responses.mock.calls[0][1].headers.Authorization).toBe("Bearer team-only");
    expect(responses.mock.calls[1][1].headers.Authorization).toBe("Bearer read-only");
  });
  it("labels planning as unavailable if the private snapshot could not load",async()=>{
    responses.mockResolvedValueOnce(Response.json([raw])).mockRejectedValueOnce(new Error());
    expect((await inventory(true)).reviewedAt).toBeNull();
  });
});
describe("A2 map and working tree",()=>{
  const repos=["citrate-core","citrate-chain","citrate-identity"].map(name=>toRepo({...raw,name},false)!);
  it("keeps all endpoints navigable and shows incoming and outgoing neighbors",()=>{
    for(const focus of [{kind:"home"},{kind:"group",group:"Network"},{kind:"repo",name:"citrate-chain"}] as const) {
      const model=layoutMap(repos,focus);
      const ids=new Set(model.nodes.map(n=>n.id));
      expect(ids.size).toBe(model.nodes.length);
      for(const e of model.edges)expect(ids.has(e.from)&&ids.has(e.to)).toBe(true);
      if(focus.kind==="repo")expect(ids.has("r:citrate-core")).toBe(true);
    }
    expect(byGroup(repos)).toHaveLength(3);
    expect(findRepos(repos,"CORE")).toHaveLength(1);
  });
  it("links to working topic guides",()=>{
    for(const g of Object.values(groups))expect(CONTENT_DOCS[g.guide]?.tier,g.guide).toBe("public");
  });
});
describe("A4 reader search",()=>{
  it("ranks actual Markdown titles and excludes inaccessible snippets",()=>{
    const page=CONTENT_DOCS["/core/models"];
    expect(searchDocs([page],"marketplace models")[0].slug).toBe(page.slug);
    expect(searchDocs([page],"absolutely-no-match")).toEqual([]);
    expect(searchDocs([{...page,tier:"confidential"},{...page,orgId:"org"},{...page,disclosureRequired:true}],"")).toEqual([]);
  });
});
