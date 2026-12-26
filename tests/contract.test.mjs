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

test("long file names cannot widen narrow screens", () => {
  const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const rule = (selector) => css.match(new RegExp(`(?:^|\\n)${selector}\\{([^}]*)\\}`))[1];
  assert.match(rule("article,form"), /grid-template-columns:minmax\(0,1fr\)/);
  const controls = rule("button,input,textarea");
  for (const decl of ["max-width:100%", "min-width:0", "width:100%"]) assert.ok(controls.includes(decl), decl);
  assert.match(css, /@media \(max-width:420px\)\{input::file-selector-button\{display:block;/);
});
