import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getCollectionItem,getHouseDay,listCollectionItems,publishedRoom,searchPublishedAlbury,publishedSummary} from '../lib/albury-data.js';
import {mcpWebHandler} from '../api/mcp.js';
const read=(name:string)=>JSON.parse(readFileSync('site/data/public/'+name+'.json','utf8'));
const {records,rooms,days,origins}=read("books");
test('Book holdings, shelf marks, room links and public catalogue agree',()=>{
 assert.equal(rooms.reduce((n:number,r:{holding:number})=>n+r.holding,0),2800);
 assert.equal(Object.values<number>(origins).reduce((n,x)=>n+x),2800);
 assert.equal(publishedSummary().totals.books,2800);
 assert.equal(listCollectionItems({collectionId:'library'}).total,1000);
 const idx=read('find').filter((r:string[])=>r[3]==='The library');
 const pages=new Set(idx.map((r:string[])=>r[2]));
 assert.equal(pages.size,1000);
 assert.equal(new Set(records.map((r:{shelf:string})=>r.shelf)).size,1000);
 for(const room of rooms){
  const info=Reflect.get(publishedRoom(room.roomId)??{},'books') as {holding:number};
  assert.equal(info?.holding,room.holding,room.name);
  assert.equal(records.filter((r:{setting:string})=>r.setting===room.name).length,room.indexed);
  assert.ok(room.indexed<=room.holding);
 }
 for(const r of records){
  assert.equal(getCollectionItem(r.code)?.title,r.title,r.code);
  assert.ok(pages.has(r.page)&&r.language&&r.author&&r.genre&&r.edition&&r.origin&&r.handling,r.code);
  for(const c of r.otherCopies??[])assert.ok((getCollectionItem(c)?.otherCopies as string[]).includes(r.code));
 }
 assert.equal(listCollectionItems({collectionId:'library',query:'Special collection'}).total,150);
 assert.equal(listCollectionItems({collectionId:'library',query:'Alex’s note'}).total,100);
 assert.equal(listCollectionItems({collectionId:'library',query:'Vestibule'}).total,200);
});
test('Five shelves of forty and the original twenty-one links plus three displays',()=>{
 const names=new Set();
 for(let i=1;i<=200;i++){
  const row=getCollectionItem('VB'+String(i).padStart(3,'0'))!;
  assert.equal(row.setting,'Vestibule');
  assert.equal(row.handling,'Ask Alex');
  assert.ok(String(row.shelf).startsWith('Shelf '+Math.ceil(i/40)));
  names.add(row.title);
 }
 assert.equal(names.size,200);
 for(const [prefix,n] of [['BK',10],['RD',11]] as const)for(let i=1;i<=n;i++)assert.ok(getCollectionItem(prefix+String(i).padStart(2,'0')));
 for(let i=1;i<=3;i++){
  const d=getCollectionItem('DS0'+i)!,r=getCollectionItem('RD0'+i)!;
  assert.equal(d.title,r.title);assert.equal(d.handling,'Under glass');assert.equal(r.handling,'Borrow');
 }
 assert.equal(searchPublishedAlbury({query:'VB200',domains:['collections']}).results[0].title,'Small Things Like These');
});
test('Every day has three distinct books and a private loan is always marked',()=>{
 assert.deepEqual(Object.keys(days),Object.keys(read('house-days')).sort());
 assert.equal(Object.keys(days).length,508);
 const vb=new Set();
 for(const date of Object.keys(days)){
  const tips=getHouseDay(date).reading!;
  assert.equal(new Set(tips.map(x=>x.title)).size,3);
  assert.deepEqual(tips.map(x=>x.handling),['Borrow','Borrow','Ask Alex']);
  assert.equal(tips[2].room,'Vestibule');vb.add(tips[2].code);
 }
 assert.equal(vb.size,200);
 assert.equal(getHouseDay('2027-01-01').reading,undefined);
});
test('MCP returns Calvino in Italian and cross-references his other copies',async()=>{
 const req={jsonrpc:'2.0',id:13,method:'tools/call',params:{name:'get_collection_item',arguments:{item:'VB001'}}};
 const res=await mcpWebHandler(new Request('http://localhost/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream'},body:JSON.stringify(req)}));
 const body=await res.text();
 for(const key of ['Italian','BK06','Vestibule','Ask Alex','alexNote','WF'])assert.ok(body.includes(key),key);
});
import {runInNewContext} from 'node:vm';
test('Welcome page resolves the old library idea and the new short read on all 508 dates',async()=>{
 const feeds=new Map(['house-days','books','life','dining-calendar','vinyl'].map(k=>[k,read(k)]));
 const links:{href:string;textContent:string}[]=[];
 let refresh=()=>{};
 const story={date:'2025-08-13',link:(href:string)=>href,subscribe:(f:()=>void)=>{refresh=f}};
 const area={dataset:{day:'welcome'},replaceChildren:()=>{links.length=0},append:(link:typeof links[number])=>links.push(link)};
 const document={querySelector:()=>area,createElement:()=>({append(){}}),getElementById:(id:string)=>['dateline','lunch'].includes(id)?{}:null};
 runInNewContext(readFileSync('site/life.js','utf8'),{document,window:{AlburyStoryDate:story},fetch:async (path:string)=>({ok:true,json:()=>feeds.get(path.split('/').pop()!.split('.')[0])})});
 await new Promise(resolve=>setImmediate(resolve));
 assert.ok(links.some(x=>x.href==='ALBURY_LIBRARY.html#RD05'));
 for(const date of Object.keys(days)){
  story.date=date;refresh();
  assert.equal(links.length,7,date);
  const pick=links.find(l=>l.href==='ALBURY_LIBRARY.html#today')!;
  assert.ok(pick.textContent.includes(String(getCollectionItem(days[date][0])!.title)),date);
 }
});
