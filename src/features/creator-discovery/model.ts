import {z} from "zod";
const text=z.string().max(300);
const list=z.array(text).max(30);
export const profileSchema=z.object({
 id:z.uuid(),slug:z.string().regex(/^[A-Za-z0-9_-]{1,100}$/),
 name:z.string().min(1).max(180),headline:z.string().max(300),bio:z.string().max(3000),
 location:text,niches:list,languages:list,formats:list,capabilities:list,
 ugc:z.boolean(),
 accounts:z.array(z.object({platform:text,handle:text,followers:z.number().int().min(0).max(1e12).nullable(),individual:z.boolean(),ownership:z.enum(["self-reported","verified","unknown"]),source:z.enum(["self-reported","provider-derived","unknown"]),observed:z.union([z.literal(""),z.iso.date()])})).max(20),
 portfolio:z.array(z.object({title:text,format:text,url:z.url({protocol:/^https?$/}).max(2048)})).max(30),
 saved:z.boolean().default(false),note:z.string().max(3000).default(""),savedRevision:z.number().int().min(0).default(0),
});
export type Profile=z.infer<typeof profileSchema>;
export const filterSchema=z.object({
 query:z.string().max(180).default(""),mode:z.enum(["All Creators","Influencer","UGC"]).default("All Creators"),
 niche:text.default(""),location:text.default(""),language:text.default(""),platform:text.default(""),
 format:text.default(""),capability:text.default(""),
 band:z.enum(["Any","100–999","1k–10k","10k–100k","100k+"]).default("Any"),
 saved:z.boolean().default(false),page:z.number().int().min(1).max(10000).default(1)
});
export type Filters=z.infer<typeof filterSchema>;
export const defaultFilters:Filters={query:"",mode:"All Creators",niche:"",location:"",language:"",platform:"",format:"",capability:"",band:"Any",saved:false,page:1};
export type Facets={niches:string[];locations:string[];languages:string[];platforms:string[];formats:string[];capabilities:string[]};
export const emptyFacets:Facets={niches:[],locations:[],languages:[],platforms:[],formats:[],capabilities:[]};
export type Results={available:boolean;items:Profile[];total:number;facets:Facets};
export type Audience={grant:string;purpose:string;valid_until:string|null;platform:string;account:string;audience:{dimension:string;buckets:{bucket:string;share:number}[];observed_on:string;source:string;denominator_kind:string;coverage_pct:number|null}[]};
export function eligibility(p:Profile,platform=""){
 const accounts=p.accounts.filter(a=>a.individual&&(!platform||a.platform===platform));
 if(accounts.some(a=>a.followers!==null&&a.followers>=100))return "Threshold met";
 if(!accounts.length||accounts.some(a=>a.followers===null))return "More information needed";
 return "Below influencer threshold";
}
export function matches(p:Profile,f:Filters){
 if(f.saved&&!p.saved)return false;
 if(f.mode==="Influencer"&&eligibility(p,f.platform)!=="Threshold met")return false;
 if(f.mode==="UGC"&&!p.ugc)return false;
 if(f.query&&![p.name,p.headline,p.location,...p.niches,...p.capabilities].join(" ").toLowerCase().includes(f.query.toLowerCase()))return false;
 if(f.niche&&!p.niches.includes(f.niche)||f.location&&p.location!==f.location||f.language&&!p.languages.includes(f.language)||f.format&&!p.formats.includes(f.format)||f.capability&&!p.capabilities.includes(f.capability))return false;
 const accounts=p.accounts.filter(a=>!f.platform||a.platform===f.platform);
 if(f.platform&&!accounts.length)return false;
 if(f.band!=="Any"){
 const [min,max]=f.band==="100–999"?[100,999]:f.band==="1k–10k"?[1000,9999]:f.band==="10k–100k"?[10000,99999]:[100000,Infinity];
 if(!accounts.some(a=>a.individual&&a.followers!==null&&a.followers>=min&&a.followers<=max))return false;
 }
 return true;
}
export function facetValues(items:Profile[]):Facets{
 const unique=(values:string[])=>Array.from(new Set(values.filter(Boolean))).sort();
 return {niches:unique(items.flatMap(p=>p.niches)),locations:unique(items.map(p=>p.location)),languages:unique(items.flatMap(p=>p.languages)),platforms:unique(items.flatMap(p=>p.accounts.map(a=>a.platform))),formats:unique(items.flatMap(p=>p.formats)),capabilities:unique(items.flatMap(p=>p.capabilities))};
}
