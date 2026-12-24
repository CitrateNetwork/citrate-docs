import {afterEach,beforeEach,describe,expect,it,vi} from "vitest";
import {GET} from "@/app/api/ecosystem/route";
import {employeeAccess} from "@/lib/auth/employee";
import {inventory} from "@/lib/ecosystem/github";

const store=vi.hoisted(()=>vi.fn());
vi.mock("@vercel/blob",()=>({get:store}));
vi.mock("@/lib/auth/employee",()=>({employeeAccess:vi.fn()}));
const github=vi.fn();
const source="CitrateNetwork",checkedAt="2026-12-22T03:10:00.000Z",generatedAt="2026-12-20T12:02:03Z";
const repo=(name:string)=>({
  owner:{login:source},name,visibility:"private",private:true,archived:false,fork:false,disabled:false,
  language:null,pushed_at:generatedAt,open_issues_count:2,topics:[],permissions:"unprojected",
});
const board={title:"Planning",url:"https://github.com/orgs/CitrateNetwork/projects/123"};
const review=(name:string)=>({
  name,url:"https://github.com/CitrateNetwork/"+name,dependencies:[] as string[],summary:"Needs review",
  status:"review",issues:1,prs:1,markers:null,ci:"SUCCESS",boards:[board],plans:[],
  openIssues:[{title:"Example",url:"https://github.com/CitrateNetwork/"+name+"/issues/1"}],
  evidence:[{label:"Example",url:"https://github.com/CitrateNetwork/"+name+"/blob/main/example.md"}],
});
const sample=()=>({source,checkedAt,repositories:[repo("alpha"),repo("beta"),repo("new")],
  snapshot:{source,generatedAt,boards:[board],repos:[{...review("alpha"),dependencies:["beta"]},review("beta")]},
  extra:"unprojected"});
const blob=(value:unknown)=>({statusCode:200,stream:Response.json(value).body});
const endpoint=(view="team")=>GET(new Request("https://docs.citrate.ai/api/ecosystem?view="+view));
beforeEach(()=>{
  vi.stubGlobal("fetch",github);
  vi.stubEnv("ALMANAC_STORE_MODE","private-blob");
  vi.stubEnv("BLOB_STORE_ID","");
  vi.stubEnv("ALMANAC_BLOB_READ_WRITE_TOKEN","isolated-test-store");
  vi.stubEnv("ALMANAC_METADATA_TOKEN","unused-direct-token");
  vi.stubEnv("UPSTASH_REDIS_REST_URL","");
  vi.mocked(employeeAccess).mockResolvedValue("granted");
});
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetAllMocks()});

describe("A8 private GitHub imports",()=>{
  it("uses private storage only after verification and retains both original timestamps on reload",async()=>{
    store.mockImplementation(async()=>blob(sample()));
    for(let i=0;i<2;i++) {
      const response=await endpoint();
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toContain("no-store");
      const result=await response.json();
      expect(result).toMatchObject({audience:"team",synced:true,checkedAt,reviewedAt:generatedAt,boards:[board]});
      expect(result.repos).toHaveLength(3);
      expect(result.repos[0]).toMatchObject({name:"alpha",dependencies:["beta"],review:{
        boards:[board],openIssues:[{title:"Example"}],evidence:[{title:"Example"}],
      }});
      expect(result.repos[2]).toMatchObject({name:"new",visibility:"private"});
      expect(result.repos[2]).not.toHaveProperty("review");
      expect(JSON.stringify(result)).not.toMatch(/isolated-test-store|unused-direct-token|unprojected/);
    }
    expect(store).toHaveBeenCalledTimes(2);
    expect(store).toHaveBeenCalledWith("almanac/v1/github-inventory.json",expect.objectContaining({
      access:"private",useCache:false,token:"isolated-test-store",abortSignal:expect.any(AbortSignal),
    }));
    expect(github).not.toHaveBeenCalled();
  });
  it("keeps the public inventory live and anonymous even on a private deployment",async()=>{
    github.mockResolvedValueOnce(Response.json([
      {...repo("citrate-core"),visibility:"public",private:false},repo("private-project"),
    ]));
    const result=await (await endpoint("public")).json();
    expect(result.repos).toHaveLength(1);
    expect(result.repos[0].name).toBe("citrate-core");
    expect(result).not.toHaveProperty("synced");
    expect(result.reviewedAt).toBeNull();
    expect(github.mock.calls[0][0]).toContain("type=public");
    expect(github.mock.calls[0][1].headers.Authorization).toBeUndefined();
    expect(store).not.toHaveBeenCalled();
    expect(employeeAccess).not.toHaveBeenCalled();
  });
  it.each([["anonymous",401],["denied",403]] as const)("rejects %s before reading storage",async (access,status)=>{
    vi.mocked(employeeAccess).mockResolvedValue(access);
    expect((await endpoint()).status).toBe(status);
    expect(store).not.toHaveBeenCalled();
    expect(github).not.toHaveBeenCalled();
  });
  it("does not fall back to the direct token for missing credentials or a misspelled mode",async()=>{
    vi.stubEnv("ALMANAC_BLOB_READ_WRITE_TOKEN","");
    await expect(inventory(true)).rejects.toThrow();
    vi.stubEnv("ALMANAC_STORE_MODE","private-blo");
    await expect(inventory(true)).rejects.toThrow();
    expect(store).not.toHaveBeenCalled();
    expect(github).not.toHaveBeenCalled();
  });
  it("returns a generic error for missing, truncated, unavailable or oversized imports",async()=>{
    store.mockResolvedValueOnce(null).mockResolvedValueOnce({statusCode:304})
      .mockResolvedValueOnce({statusCode:200,stream:new Response('{"confidential":').body})
      .mockResolvedValueOnce({statusCode:200,stream:new Response(" ".repeat(3*1024*1024+1)).body})
      .mockRejectedValueOnce(new Error("confidential"));
    for(let i=0;i<5;i++){
      const response=await endpoint();
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({error:"unavailable"});
    }
    expect(github).not.toHaveBeenCalled();
  });
  it("refuses incomplete rosters, invalid reviews, cross-organization data and unsafe links",async()=>{
    const invalid:((data:ReturnType<typeof sample>)=>void)[]=[
      d=>{d.source="Elsewhere"},d=>{d.checkedAt="yesterday"},d=>{d.snapshot.generatedAt="invalid"},
      d=>{d.snapshot.source="Elsewhere"},d=>{d.snapshot.repos=[]},d=>{d.repositories=[]},
      d=>{d.repositories[0].owner.login="Elsewhere"},d=>{d.repositories[0].private=false},
      d=>{d.repositories[0].open_issues_count=-1},d=>{d.repositories[0].name="repo-ghsa-123"},
      d=>{Reflect.deleteProperty(d.repositories[0],"fork")},d=>{d.repositories.push(repo("ALPHA"))},
      d=>{d.repositories.shift()},d=>{d.snapshot.repos.push(review("alpha"))},
      d=>{d.snapshot.repos[0].dependencies=["absent"]},d=>{d.snapshot.repos[0].status="complete"},
      d=>{d.snapshot.repos[0].openIssues[0].url="javascript:void(1)"},
      d=>{d.snapshot.repos[0].evidence[0].url="https://github.com/CitrateNetwork/../Elsewhere/example"},
      d=>{d.snapshot.boards=[{title:"Unrelated",url:"https://github.com/orgs/Elsewhere/projects/123"}]},
    ];
    for(const change of invalid){
      const data=sample();
      change(data);
      store.mockResolvedValueOnce(blob(data));
      await expect(inventory(true),change.toString()).rejects.toThrow("Incomplete private inventory");
    }
    expect(github).not.toHaveBeenCalled();
  });
});
