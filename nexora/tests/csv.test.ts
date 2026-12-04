import assert from "node:assert/strict";
import { test } from "node:test";
import { toCSV } from "../src/lib/csv";

test("csv uses BOM, semicolons and escapes quotes/newlines", () => {
  const out = toCSV(["a", "b"], [["x;y", 'diz "oi"'], [null, 3]]);
  assert.ok(out.startsWith("﻿"));
  assert.equal(out.slice(1), 'a;b\r\n"x;y";"diz ""oi"""\r\n;3');
});

test("csv neutralises spreadsheet formulas", () => {
  assert.equal(toCSV(["f"], [["=SUM(A1)"]]).split("\r\n")[1], "'=SUM(A1)");
});
