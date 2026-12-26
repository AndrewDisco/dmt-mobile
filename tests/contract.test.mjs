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

test("each form explains metadata and bystander consent before sending", () => {
  const forms = html.match(/<form\b[^>]*>[\s\S]*?<\/form>/gi);
  for (const form of forms) {
    const hint = form.match(/<details>[\s\S]*?<\/details>/i);
    assert.ok(hint, "form has a selection-time hint");
    assert.ok(form.indexOf(hint[0]) < form.indexOf("<button"), "hint precedes the send button");
    assert.doesNotMatch(hint[0], /<(?:input|textarea|button|a)\b|\bname=/i);
    assert.match(hint[0], /back out/i);
  }
  assert.match(forms[0], /<details>[\s\S]*location[\s\S]*other people/i);
  assert.match(forms[1], /<details>[\s\S]*personal note[\s\S]*group chat/i);
  assert.match(html, /<footer>[\s\S]*LAN HTTP is unencrypted/);
});
