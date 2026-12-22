import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {getCollectionItem,getHouseDay,listCollectionItems,searchAlbury} from "../lib/albury-data.js";

const load=(file:string)=>JSON.parse(readFileSync("site/data/public/"+file+".json","utf8"));
const films=load("life").find((x:{id:string})=>x.id==="cinema").rooms.filter((f:{code:string})=>f.code.startsWith("FL"));
test("Albury films resolve through search, alternate titles, notes and legacy links",()=>{
 const html=readFileSync("ALBURY_CINEMA.html","utf8");
 const index=new Set(load("find").map((r:string[])=>r[2]));
 assert.equal(films.length,300);
 assert.equal(new Set(films.map((f:{title:string})=>f.title)).size,300);
 assert.equal(listCollectionItems({collectionId:"cinema",query:"Alex’s Picks"}).total,28);
 assert.equal(getCollectionItem("FL01")?.title,"Lawrence of Arabia");
 assert.equal(getCollectionItem("FL001")?.printOwner,"Alex Wilson");
 assert.equal(getCollectionItem("The Young Girls of Rochefort")?.code,"FL001");
 assert.equal(getCollectionItem("기생충")?.title,"Parasite");
 assert.ok(searchAlbury({query:"Tampopo Japanese",domains:["collections"]}).total);
 for(const f of films){
  assert.ok(index.has(f.page));
  assert.ok(html.includes('id="'+f.code+'"'));
  assert.ok(f.languages.length && f.collections.length);
  assert.equal(Boolean(f.alexNote),f.collections.includes("Alex’s Picks"));
 }
});
test("The daily film spans the entire catalogue before repeating and never books a screening",()=>{
 const days=load("house-days"), seen=new Map<string,number>();
 const dates=Object.keys(days).sort();
 assert.equal(dates.length,508);
 for(const [i,date] of dates.entries()){
  const code=days[date].film, day=getHouseDay(date);
  assert.equal(day.suggestions?.film.code,code);
  assert.ok(day.suggestions?.film.page.endsWith("ALBURY_CINEMA.html#"+code));
  assert.deepEqual(day.confirmedEvents,[]);
  if(seen.has(code))assert.ok(i>=300 && i-seen.get(code)!>=170);
  seen.set(code,i);
 }
 assert.equal(seen.size,300);
});
