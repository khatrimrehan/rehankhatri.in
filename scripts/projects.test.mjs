import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { parseCSV } from "../project-source/funnel.js";
import { projects } from "../src/data/projects.js";
import { studies } from "../src/data/studies.js";

test("Each project has a unique route, case study and two screenshots", () => {
  assert.equal(projects.length, 4);
  assert.equal(new Set(projects.map(p => p.slug)).size, 4);
  for (const p of projects) {
    assert.ok(studies[p.slug]?.build);
    assert.equal(p.preview, undefined);
    for (const src of [p.image, p.mobile]) assert.ok(existsSync("public" + src));
  }
});
const header = "channel,visits,trials,paid\r\n";
test("CSV parses zero counts, spaces and non-English names", () => {
  assert.deepEqual(parseCSV(header + "Café, 0,0,0"), [["Café",0,0,0]]);
});
test("CSV rejects invalid counts, duplicate channels and malformed data", () => {
  for (const row of ["", "X,0,1,0", "X,4,3,4", "X,-1,0,0", "X,3,2,1\nx,1,1,1", "X,4,2"]) {
    assert.throws(() => parseCSV(header + row));
  }
  assert.throws(() => parseCSV("wrong,header\nX,2,1,0"));
});
