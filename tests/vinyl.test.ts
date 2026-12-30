import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getCollectionItem,getHouseDay,listCollectionItems,publishedRoom,searchPublishedAlbury,publishedSummary} from '../lib/albury-data.js';
import {mcpWebHandler} from '../api/mcp.js';
const raw=(file:string)=>JSON.parse(readFileSync('site/data/public/'+file+'.json','utf8'));
const {rooms,records,days}=raw('vinyl');
test('Nine turntables and 1,000 numbered copies have one home each',()=>{
 assert.equal(publishedSummary().totals.vinylRecords,4200);
 assert.equal(rooms.length,9);
 assert.equal(rooms.reduce((n:number,r:{holding:number})=>n+r.holding,0),4200);
 assert.equal(listCollectionItems({collectionId:'vinyl'}).total,1000);
 const idx=raw('find').filter((row:string[])=>row[3]==='Vinyl');
 const pages=new Set(idx.map((r:string[])=>r[2]));
 assert.equal(pages.size,1000);
 assert.equal(new Set(records.map((r:{shelf:string})=>r.shelf)).size,1000);
 for(const room of rooms){
  const info=Reflect.get(publishedRoom(room.roomId)!, 'vinyl') as {holding:number};
  assert.equal(info.holding,room.holding);
  assert.equal(records.filter((r:{shelving:string})=>r.shelving===room.name).length,room.indexed);
 }
 assert.equal(records.filter((r:{alexNote:string})=>r.alexNote).length,100);
 for(const r of records){
  assert.ok(pages.has(r.page));
  assert.equal(getCollectionItem(r.code)?.title,r.title);
  for(const alt of r.otherCopies??[])assert.equal(getCollectionItem(alt.code)?.title,r.title);
 }
 for(const f of raw('life').find((g:{id:string})=>g.id==='music').rooms.filter((r:{code:string})=>r.code.startsWith('LP'))){
  const row=getCollectionItem(f.code)!;
  assert.equal(row.edition,f.edition);assert.equal(row.source,f.source);
  assert.ok((row.otherCopies as {handling:string}[]).some(x=>x.handling==='Playing copy'));
 }
 assert.equal(searchPublishedAlbury({query:'Goodbye Yellow Brick Road',domains:['collections']}).results.filter(x=>x.title==='Goodbye Yellow Brick Road').length,4);
});
test('All 4,572 dated suggestions are on the right shelf and cleared for play',()=>{
 assert.equal(Object.keys(days).length,508);
 let prev:string[]=[];
 for(const d of Object.keys(days).sort()){
  const choices=getHouseDay(d).turntables!;
  assert.equal(choices.length,9);
  assert.equal(new Set(choices.map(c=>c.code)).size,9);
  choices.forEach((x,i)=>{
   const row=records[Number(x.code.slice(2))-1];
   const current=(s:string)=>s==='The Listening Room'?'The Tasting Room':s;
   assert.equal(x.room,current(rooms[i].name));
   assert.equal(current(row.shelving),x.room);
   assert.equal(getCollectionItem(x.code)?.shelving,x.room);
   assert.equal(row.handling,'Playing copy');
   assert.notEqual(prev[i],x.code);
  });
  prev=choices.map(x=>x.code);
 }
 assert.equal(getHouseDay('2027-01-01').turntables,undefined);
});
test('Read-only collection call serves notes, sibling copies and room placement',async()=>{
 const req={jsonrpc:"2.0",id:11,method:"tools/call",params:{name:"get_collection_item",arguments:{item:"LP01"}}};
 const res=await mcpWebHandler(new Request("http://localhost/mcp",{method:"POST",headers:{"content-type":"application/json",accept:"application/json, text/event-stream"},body:JSON.stringify(req)}));
 const body=await res.text();
 for(const k of ['LP987','Music Room','alexNote','Walnut cabinet'])assert.ok(body.includes(k),k);
});
