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

test("keyboard focus stays visible on every control", () => {
  const css = html.match(/<style>([\s\S]*?)<\/style>/i)[1];
  assert.match(css, /(?:^|\n|\})\s*:focus-visible\s*\{[^}]*outline:\s*3px solid/);
  for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    if (/outline:\s*(?:none|0)\b/.test(body)) {
      assert.match(selector, /:not\(:focus-visible\)/, `${selector.trim()} hides keyboard focus`);
    }
  }
});
