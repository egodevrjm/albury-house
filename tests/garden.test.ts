import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getImage, getCollectionItem, searchAlbury } from "../lib/albury-data.js";

test("one garden guide connects both lawns, fourteen beds and the seasonal notebook", () => {
  const html = readFileSync("ALBURY_GARDEN.html", "utf8");
  const index: string[][] = JSON.parse(readFileSync("site/data/public/find.json", "utf8"));
  const entries = index.filter(row => row[2].startsWith("ALBURY_GARDEN.html#"));
  assert.equal(entries.length, 38);
  for (const [title,,url] of entries) {
    const id = url.split("#")[1];
    assert.equal(getCollectionItem(id)?.title, title);
    const image = getImage(id);
    assert.ok(image && html.includes(String(image.path)), id);
    assert.ok(String(image.visible_details).length > 25, id);
    assert.ok(html.includes('id="' + id + '"'));
  }
  for (let i = 1; i <= 14; i++) {
    const item = getCollectionItem("KG" + String(i).padStart(2,"0"));
    assert.ok(String(item?.setting).includes(i%2 === 1 ? "Lawn side" : "Wall side"));
  }
  assert.ok(searchAlbury({query:"Sungold"}).results.some(r => r.code === "KG06"));
  for (const file of ["ALBURY_HOUSE_GUIDE.html","ALBURY_HOUSE_TOUR.html","THE_CEDARS.html","ALBURY_CEDARS_TOUR.html","site/walk.js"]) {
    assert.ok(readFileSync(file,"utf8").includes("ALBURY_GARDEN.html"),file);
  }
});
