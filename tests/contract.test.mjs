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

test("layout respects display cutout safe areas with a zero-inset fallback", () => {
  assert.match(html, /<meta name="viewport" content="[^"]*viewport-fit=cover/);
  const style = html.match(/<style>([\s\S]*?)<\/style>/)[1];
  const [base, safe] = style.split(/@supports[^{]*\{/);
  assert.ok(safe, "safe-area rules sit behind an @supports guard");
  assert.match(base, /body\{[^}]*padding:0 18px 25px/);
  assert.match(base, /header\{[^}]*padding:24px 24px 52px;margin:0 -18px -36px/);
  for (const side of ["top", "right", "bottom", "left"]) {
    assert.match(safe, new RegExp(`env\\(safe-area-inset-${side},0px\\)`));
  }
  const body = safe.match(/body\{([^}]*)\}/)[1];
  const header = safe.match(/header\{([^}]*)\}/)[1];
  assert.match(body, /max\(18px,env\(safe-area-inset-left,0px\)\)/);
  assert.match(body, /max\(18px,env\(safe-area-inset-right,0px\)\)/);
  assert.match(body, /max\(25px,env\(safe-area-inset-bottom,0px\)\)/);
  assert.match(header, /calc\(24px \+ env\(safe-area-inset-top,0px\)\)/);
  assert.match(header, /calc\(-1\*max\(18px,env\(safe-area-inset-left,0px\)\)\)/);
  assert.match(header, /calc\(-1\*max\(18px,env\(safe-area-inset-right,0px\)\)\)/);
});
