import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("desktop can insert one escaped offer", () => {
  assert.equal(html.split("<!--OFFER-->").length, 2);
});

test("uploads and notes post to the current session URL", () => {
  const forms = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/gi);
  assert.equal(forms.length, 2);
  for (const form of forms) {
    assert.match(form, /method="post"/i);
    assert.match(form, /enctype="multipart\/form-data"/i);
    assert.doesNotMatch(form, /\baction=/i);
  }
  assert.match(forms[0], /type="file" name="file"/);
  assert.match(forms[1], /textarea name="message"/);
  assert.doesNotMatch(html, /<script|<base|(?:src|href)="https?:/i);
});

test("files are collected only by explicit single selection", () => {
  const input = html.match(/<input\b[^>]*type="file"[^>]*>/i)[0];
  assert.doesNotMatch(input, /\b(?:capture|multiple|webkitdirectory|autofocus)\b/i);
  assert.doesNotMatch(html, /getUserMedia|navigator\.|on(?:change|load|input)=/i);
});

test("spending diary fixture holds only weekly category totals", () => {
  const csv = readFileSync(new URL("fixtures/spending-diary-weekly.csv", import.meta.url), "utf8");
  const [header, ...rows] = csv.trim().split(/\r?\n/);
  assert.equal(header, "week,category,currency,total");
  assert.equal(new Set(rows.map((row) => row.split(",")[0])).size, 4);
  for (const row of rows) {
    assert.match(row, /^\d{4}-W\d{2},[a-z ]+,[A-Z]{3},\d+\.\d{2}$/);
  }
});
