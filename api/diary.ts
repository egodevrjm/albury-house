import {nodeHandler} from "../lib/node-http.js";
import {diary,outlook} from "../lib/historical.js";
export async function response(request:Request){
 if(request.method!=="GET")return new Response(null,{status:405});
 const p=new URL(request.url).searchParams;
 const date=p.get("date")??"",time=p.get("time")??"14:00",view=p.get("view")??"day";
 if(!["day","weather","calendar"].includes(view)||date<"2025-08-01"||date>"2026-12-31")return Response.json({error:"Choose a date from August 2025 to December 2026."},{status:400});
 try{
  const startDate=p.get("start")??date,endDate=p.get("end")??startDate;
  if(startDate<"2025-08-01"||endDate>"2026-12-31")throw Error("Outside calendar range");
  const [weather,events]=await Promise.all([view==="calendar"?null:outlook(date,time),view==="weather"?null:diary({startDate,endDate,asOf:date,time,limit:500,query:p.get("q")?.trim().slice(0,100)})]);
  return Response.json({date,time,weather,events},{headers:{"Cache-Control":"public, max-age=60, s-maxage=900, stale-while-revalidate=3600"}});
 }catch{return Response.json({error:"Choose a valid date and London time."},{status:400})}
}
export default nodeHandler(response);
