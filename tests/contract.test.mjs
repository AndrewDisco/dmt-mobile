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

test("data rights walkthrough keeps each consent choice separate and adds no controls", () => {
  const rights = html.match(/<details>[\s\S]*?<\/details>/gi);
  assert.equal(rights.length, 1);
  const [walkthrough] = rights;
  assert.match(walkthrough, /<summary>Your data rights<\/summary>/);
  const choices = [...walkthrough.matchAll(/<li><b>([^<]+)<\/b>/g)].map((m) => m[1]);
  assert.deepEqual(choices, ["Collect", "Publish", "Buyer access", "Training"]);
  assert.match(walkthrough, /allow collection and refuse sale/);
  assert.match(walkthrough, /buyer, purpose, content, duration or price needs another review/);
  assert.match(walkthrough, /stop future access and ask a buyer to delete/);
  assert.doesNotMatch(walkthrough, /<(?:form|input|button|textarea|select|a)\b/i);
});
