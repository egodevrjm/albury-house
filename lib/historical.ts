import { getForecast, listEvents } from "./albury-data.js";

const origin = "https://historical-world-calendar.vercel.app/mcp";
const provider = "Historical World Events";
const archiveStart = "2025-08-13", archiveEnd = "2026-08-13";
const labels: Record<string,string> = {local_event:"London",sport_fixture:"Sport",fashion:"Fashion",transport:"Transport",cultural_release:"Culture"};
type Fact = { id:string; title:string; summary:string; event_place:string; status:string; category:string;
  event:{date?:string; through?:string; at?:string; until?:string};
  public:{at?:string; date?:string}; sources:{publisher:string;url:string}[] };
type Result = { items:Fact[]; archive_version:string; coverage_gaps:string[] };
const cache = new Map<string,{until:number;value:Promise<Result>}>();
function check(date:string){
 if(!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date) throw Error("Invalid calendar date");
}
// Accept the first occurrence of a repeated hour. A skipped hour has no valid instant.
export function londonInstant(date:string,time="14:00"){
 check(date);
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error("Choose a London time in HH:mm.");
 const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 for(const suffix of ["+01:00","+00:00"]){
  const instant=date+"T"+time+":00"+suffix;
  if(fmt.format(new Date(instant))===time)return instant;
 }
 throw Error("That London time falls in the spring clock change.");
}
async function call(args:Record<string,unknown>):Promise<Result>{
 const res=await fetch(origin,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json, text/event-stream"},
  body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"search_calendar",arguments:args}}),signal:AbortSignal.timeout(6500),redirect:"error"});
 if(!res.ok)throw Error("Calendar unavailable");
 const raw=await res.text();
 const line=raw.split(/\r?\n/).find(s=>s.startsWith("data:")&&s.includes('"result"'));
 const reply=JSON.parse(line?line.slice(5):raw);
 const result=reply.result?.structuredContent;
 if(!Array.isArray(result?.items)||reply.result.isError)throw Error("No Historical response");
 return result;
}
async function search(category:string,start:string,end:string,cutoff:string,terms?:string[]){
 const args={category,place:"London",start_date:start,end_date:end,known_as_of:cutoff,limit:20,terms};
 const key=JSON.stringify(args),entry=cache.get(key);
 if(entry&&entry.until>Date.now())return entry.value;
 if(cache.size>=256)cache.delete(cache.keys().next().value!);
 const value=call(args).catch(error=>{cache.delete(key);throw error});
 cache.set(key,{value,until:Date.now()+600000});
 return value;
}
function published(f:Fact,at:string){
 return !!f.event&&!!f.title&&!!f.summary&&f.sources?.some(s=>/^https?:\/\//.test(s.url))&&
 (f.public?.at ? Date.parse(f.public.at)<=Date.parse(at) : !!f.public?.date&&f.public.date<at.slice(0,10));
}
export async function outlook(date:string,time?:string){
 const day=getForecast(date),known_as_of=londonInstant(date,time);
 const fallback=(reason:string)=>({...day,known_as_of,source:"Albury fallback · fictional story weather",fallback_reason:reason});
 if(date<archiveStart||date>archiveEnd)return fallback("Outside Historical coverage.");
 try{
  const data=await search("weather_forecast",date,date,known_as_of);
  const bulletins=data.items.filter(f=>published(f,known_as_of)&&f.category==="weather_forecast"&&
   (!f.event.until||Date.parse(f.event.until)>Date.parse(known_as_of)));
  if(!bulletins.length)return fallback("No verified forecast available at this time.");
  return {date,day:day.day,location:"London",timeZone:"Europe/London",known_as_of,source:provider,fictional:false,
   condition:bulletins.map(f=>f.title).join(" · "),bulletins,archive_version:data.archive_version,
   scope:"Regional forecasts and alerts. No on-site observations or inferred daily measurements.",
   forecastUrl:day.forecastUrl+"&time="+known_as_of.slice(11,16)};
 }catch{return fallback("Historical is temporarily unavailable.")}
}
export type Range={startDate:string;endDate?:string;asOf?:string;time?:string;category?:string;query?:string;offset?:number;limit?:number};
type Listing=Record<string,unknown>&{title:string;start_date:string;end_date:string;category:string;source:string};
const normal=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,"");
function listing(f:Fact):Listing{
 const start=f.event.date??f.event.at!.slice(0,10);
 const source=f.sources.find(s=>/^https?:\/\//.test(s.url))!;
 return {id:"historical-"+f.id,title:f.title,start_date:start,end_date:f.event.through??f.event.until?.slice(0,10)??start,
  category:labels[f.category]??f.category,location:f.event_place,description:f.summary,
  time:f.event.at?.slice(11,16),starts_at:f.event.at,ends_at:f.event.until,status:f.status,
  historical_category:f.category,source:provider,source_url:source.url,publisher:source.publisher,public:f.public,
  access:"Public listing",notes:"",fictional:false};
}
export async function diary(input:Range){
 const {startDate,endDate=startDate,asOf=startDate,time,offset=0,limit=50,query,category}=input;
 check(startDate);check(endDate);
 if(endDate<startDate)throw Error("End precedes start.");
 const known_as_of=londonInstant(asOf,time);
 const start=startDate<archiveStart?archiveStart:startDate,end=endDate>archiveEnd?archiveEnd:endDate;
 const active=start<=end&&asOf>=archiveStart&&asOf<=archiveEnd;
 const missing:string[]=[],limited:string[]=[];
 const groups=active?await Promise.all(Object.keys(labels).map(async key=>{
  try{
   const data=await search(key,start,end,known_as_of,query?.trim()?[query.trim()]:undefined);
   if(data.items.length===20)limited.push(key);
   return data.items.filter(f=>published(f,known_as_of)&&f.category===key&&(f.event.date||f.event.at)).map(listing);
  }catch{missing.push(key);return []}
 })): [];
 const historical=groups.flat().filter(x=>x.start_date<=endDate&&x.end_date>=startDate);
 const combined:Listing[]=[];
 const titleKey=(s:string)=>normal(s.replace(/^the /i,"").replace(/ at (the )?(V&A|Design Museum|Somerset House|Hayward Gallery|Royal Albert Hall)$/i,""));
 const add=(item:Listing)=>{
  const key=titleKey(item.title);
  if(combined.some(e=>e.start_date<=item.end_date&&e.end_date>=item.start_date&&titleKey(e.title)===key&&(!e.time||!item.time||e.time===item.time)))return;
  combined.push(item);
 };
 historical.sort((a,b)=>a.start_date.localeCompare(b.start_date)||String(a.time??'99').localeCompare(String(b.time??'99'))).forEach(add);
 const legacy=listEvents({startDate,endDate,limit:100});
 const local=[...legacy.items];
 while(local.length<legacy.total){const more=listEvents({startDate,endDate,offset:local.length,limit:100}).items;if(!more.length)break;local.push(...more)}
 for(const e of local){
  if(startDate===endDate&&e.id==="bbc-proms-2025"&&historical.some(x=>/\bproms?\b/i.test(x.title)))continue;
  add({...e,source:"Albury fallback · house calendar",fallback:true} as unknown as Listing);
 }
 if(startDate===endDate){
  const rank=(e:Listing)=>e.fallback?4:e.start_date!==startDate?3:e.time?(String(e.time)>=known_as_of.slice(11,16)?0:1):2;
  combined.sort((a,b)=>rank(a)-rank(b));
 }
 const rows=combined.filter(e=>(!category||[e.category,e.historical_category].some(c=>normal(String(c))===normal(category)))&&
  (!query||[e.title,e.description,e.location,e.category].join(" ").toLowerCase().includes(query.trim().toLowerCase())));
 return {startDate,endDate,known_as_of,total:rows.length,offset,limit,items:rows.slice(offset,offset+limit),
  historical:{source:provider,coverage:[archiveStart,archiveEnd],available:active&&missing.length<Object.keys(labels).length,
   unavailable:missing,limited,notice:!active?"Outside Historical coverage.":missing.length?"Some archive sections are unavailable.":limited.length?"Selected archive listings. Narrow the dates or search for more.":"Archive listings available by the selected time.",
   fallback:"Albury listings supplement the archive. Their original publication time is unknown. A listing never implies attendance."}};
}
