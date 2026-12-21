import {test} from "node:test";
import assert from "node:assert/strict";
import {diary,londonInstant,outlook} from "../lib/historical.js";
import {response} from "../api/diary.js";
import {mcpWebHandler} from "../api/mcp.js";

test("London time follows summer time, winter time and both clock changes",()=>{
 assert.equal(londonInstant("2025-08-13"),"2025-08-13T14:00:00+01:00");
 assert.equal(londonInstant("2025-12-25","18:30"),"2025-12-25T18:30:00+00:00");
 assert.throws(()=>londonInstant("2026-03-29","01:30"));
 assert.equal(londonInstant("2025-10-26","01:10"),"2025-10-26T01:10:00+01:00");
 assert.throws(()=>londonInstant("2026-02-29"));
});
test("Historical data reaches the site, dated MCP queries and lighting without mixing fictional weather or future results",async t=>{
 const day="2025-08-17";
 const fixture={id:"united-arsenal",event_place:"Old Trafford",category:"sport_fixture",title:"Manchester United v Arsenal",summary:"Scheduled on Sky Sports.",event:{at:day+"T16:30:00+01:00"},public:{date:"2025-06-18"},sources:[{url:"https://www.premierleague.com/",publisher:"Premier League"}]};
 const forecast={...fixture,id:"regional",title:"Weekend forecast",category:"weather_forecast",summary:"A regional outlook.",event:{date:day},public:{at:day+"T11:39:00+01:00"}};
 t.mock.method(globalThis,"fetch",async(url:string,options:RequestInit)=>{
   assert.equal(url,"https://historical-world-calendar.vercel.app/mcp");
   const a=JSON.parse(String(options.body)).params.arguments;
   if(a.known_as_of.includes("20:00:00"))throw Error("offline");
   const items=[fixture,forecast,{...fixture,id:"late",title:"Later update",public:{at:day+"T17:00:00+01:00"}}].filter(f=>f.category===a.category);
   return Response.json({result:{structuredContent:{items,coverage_gaps:[],archive_version:"test"}}});
 });
 const before=await outlook(day,"11:38");
 assert.equal(before.fictional,true);
 const web=await response(new Request("https://albury-house.vercel.app/api/diary?date="+day+"&time=16:00"));
 const data=await web.json();
 assert.equal(data.weather.fictional,false);
 assert.equal(data.weather.highC,undefined);
 assert.equal(data.weather.bulletins[0].title,forecast.title);
 assert.equal(data.events.items[0].time,"16:30");
 assert.ok(!data.events.items.some((i:{title:string})=>i.title==="Later update"));
 const call=async(name:string,args:object)=>{
  const res=await mcpWebHandler(new Request("http://localhost/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name,arguments:args}})}));
  const raw=await res.text();
  return JSON.parse(raw.split("\n").find(line=>line.startsWith("data:"))?.slice(5)??raw).result.structuredContent;
 };
 const args={date:day,time:"16:00"};
 const ctx=await call("get_date_context",args);
 assert.equal(ctx.menu.date,day);
 assert.equal(ctx.weather.condition,forecast.title);
 assert.equal(ctx.house.confirmedEvents.length,0);
 assert.deepEqual(ctx.events,data.events.items);
 assert.deepEqual(await call("get_forecast",args),data.weather);
 assert.equal((await call("get_events_for_date",{...args,category:"Sport"})).events[0].title,fixture.title);
 assert.equal((await call("list_events",{start_date:day,time:"16:00",query:"Arsenal"})).items[0].title,fixture.title);
 assert.equal((await call("get_visual_scene",{...args,room_id:"garden-room",include:["lighting"]})).lighting.weather.condition,forecast.title);
 assert.equal((await outlook(day,"20:00")).fictional,true);
 const offline=await diary({startDate:day,time:"20:00"});
 assert.ok(offline.items.length&&offline.items.every(i=>i.fallback));
 assert.match((await outlook("2025-08-11")).source,/fallback/);
});
