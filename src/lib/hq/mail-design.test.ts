import assert from "node:assert/strict";
import { test } from "node:test";
import { brandedMail, type MailDesign } from "./mail-design.ts";

const base: MailDesign = {
  siteUrl: "https://example.com/", subject: "Paper to sign", preheader: "Please sign", title: "Code of Conduct", highlight: "to sign.",
  facts: [["For", "Asha"], ["Return by", ""]], paras: ["Hi Asha,\nhello"], button: { text: "Open the paper", url: "https://example.com/papers/abc?a=1&b=2" },
};

test("shows the logo, the button link and only the facts that have a value", () => {
  const html = brandedMail(base);
  assert.match(html, /src="https:\/\/example\.com\/brand\/fm-logo-mail\.png"/);
  assert.match(html, /href="https:\/\/example\.com\/papers\/abc\?a=1&amp;b=2"/);
  assert.match(html, /Hi Asha,<br>hello/);
  assert.ok(html.includes(">For<") && !html.includes("Return by"));
});

test("escapes everything that comes from a record", () => {
  const bad = `<script>"x"</script>`;
  const html = brandedMail({ ...base, subject: bad, preheader: bad, title: bad, highlight: bad, facts: [[bad, bad]], paras: [bad], steps: { title: bad, items: [bad] }, signer: { name: bad, title: bad }, replyTo: bad, note: bad });
  assert.ok(!html.includes("<script"));
});
