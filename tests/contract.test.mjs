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

test("note field keeps a visible label and hint after typing", () => {
  const textarea = html.match(/<textarea\b[^>]*>/i)[0];
  const id = textarea.match(/\bid="([^"]+)"/)?.[1];
  assert.ok(id, "textarea needs an id for its label");
  const label = html.match(new RegExp(`<label\\b[^>]*\\bfor="${id}"[^>]*>([\\s\\S]*?)<\\/label>`, "i"));
  assert.ok(label, "textarea needs an associated <label>");
  assert.match(label[1].replace(/<[^>]+>/g, ""), /\S/, "label needs visible text");
  const hintId = textarea.match(/\baria-describedby="([^"]+)"/)?.[1];
  assert.ok(hintId, "textarea needs a persistent description");
  const hint = html.match(new RegExp(`<[a-z]+\\b[^>]*\\bid="${hintId}"[^>]*>([^<]*)<`, "i"));
  assert.ok(hint, "description element must exist");
  assert.match(hint[1], /permission/i, "consent hint must not live only in the placeholder");
  const placeholder = textarea.match(/\bplaceholder="([^"]*)"/)?.[1] ?? "";
  assert.doesNotMatch(placeholder, /permission/i);
});
