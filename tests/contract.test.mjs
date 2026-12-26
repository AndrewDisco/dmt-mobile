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

// Mirrors the desktop handler: escape() and Offer::render() in ipto-ai/dmt src-tauri/src/mobile.rs.
const escape = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const renderOffer = ({ license, title, terms, contact, hash }) =>
  html.replace(
    "<!--OFFER-->",
    `<small>${escape(license)}</small><h1>${escape(title)}</h1><strong>$99999.99 USD</strong>` +
      `<p>4294967295 rows · 65535 columns · Quality 100/100</p><p>${escape(terms)}</p>` +
      `<p>Seller · ${escape(contact)}</p><small>SHA-256</small><code>${escape(hash)}</code>`,
  );
const hash = "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08";
const longOffers = {
  "an unbroken word": "Synthetic" + "x".repeat(500) + " terms. ".repeat(40),
  "line breaks and Unicode": "Line one: résumé ✓ 日本語 🧾 <b>&amp;\n\n  Indented line\nلغة عربية\r\n".repeat(20),
};
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
const rule = (selector) => css.match(new RegExp(`^${selector}\\{([^}]*)\\}`, "m"))?.[1] ?? "";

for (const [name, raw] of Object.entries(longOffers)) {
  test(`maximum-length offer terms with ${name} render verbatim`, () => {
    const terms = [...raw].slice(0, 800).join("");
    assert.equal([...terms].length, 800);
    const page = renderOffer({ license: "CC-BY-4.0", title: "Synthetic weekly totals", terms, contact: "seller@example.invalid", hash });
    const end = page.indexOf("</p><p>Seller");
    const paragraph = page.slice(page.lastIndexOf("<p>", end) + 3, end);
    const unescape = (s) => s.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
    assert.equal(unescape(paragraph), terms);
    assert.doesNotMatch(paragraph, /<(?!\/?p>)/);
    assert.match(page, new RegExp(`<code>${hash}</code>`));
  });
}

test("long offers wrap inside the card and the digest stays selectable", () => {
  assert.match(rule("article,form"), /overflow-wrap:anywhere/);
  assert.match(rule("p"), /white-space:pre-wrap/);
  assert.match(rule("code"), /display:block/);
  assert.match(rule("code"), /user-select:all/);
  assert.doesNotMatch(css, /user-select:none|white-space:nowrap|overflow:hidden|text-overflow/);
  const viewport = html.match(/<meta name="viewport" content="([^"]*)"/)[1].split(/\s*,\s*/);
  assert.ok(viewport.includes("width=device-width"));
  assert.ok(viewport.includes("initial-scale=1"));
});
