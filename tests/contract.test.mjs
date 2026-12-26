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

test("file picker keeps a visible label and size hint as its name and description", () => {
  const input = html.match(/<input\b[^>]*type="file"[^>]*>/i)[0];
  const id = input.match(/\bid="([^"]+)"/)?.[1];
  assert.ok(id, "file input needs an id for its label");
  assert.doesNotMatch(input, /\baria-label(?:ledby)?=/i, "name must come from the visible label");
  const label = html.match(new RegExp(`<label\\b[^>]*\\bfor="${id}"[^>]*>([\\s\\S]*?)<\\/label>`, "i"));
  assert.ok(label, "file input needs an associated <label>");
  assert.equal(label[1].replace(/<[^>]+>/g, "").trim(), "Photos, videos &amp; files");
  const hintId = input.match(/\baria-describedby="([^"]+)"/)?.[1];
  assert.ok(hintId, "file input needs the size hint as its description");
  const hint = html.match(new RegExp(`<[a-z]+\\b[^>]*\\bid="${hintId}"[^>]*>([^<]*)<`, "i"));
  assert.ok(hint, "size hint element must exist");
  assert.match(hint[1], /\b64 MiB\b/);
});
