/**
 * The FrameMind look for emails: a black header with the logo, a lime strip for the key facts, clear sections and one button.
 * Tables and inline styles only, because email apps ignore most other CSS. Pure functions: every value is escaped here.
 */
const FONT = "font-family:'DM Sans','Segoe UI',Helvetica,Arial,sans-serif;";
const e = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export interface MailDesign {
  /** the site's address, for the logo and the footer link */
  siteUrl: string;
  subject: string;
  /** the line an inbox shows after the subject */
  preheader: string;
  title: string;
  /** the last words of the headline, in lime */
  highlight?: string;
  facts?: [label: string, value: string][];
  paras: string[];
  button: { text: string; url: string };
  steps?: { title: string; items: string[] };
  signer?: { name: string; title?: string };
  replyTo?: string;
  /** small print under the signature */
  note?: string;
}

export function brandedMail(m: MailDesign): string {
  const site = m.siteUrl.replace(/\/+$/, "");
  const para = (t: string) => `<p style="margin:0 0 16px;${FONT}font-size:16px;line-height:26px;color:#3a3a38">${e(t).replace(/\n/g, "<br>")}</p>`;
  const facts = (m.facts ?? []).filter(([, v]) => v);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${e(m.subject)}</title></head>
<body style="margin:0;padding:0;background:#ebeae4">
<div style="display:none;max-height:0;overflow:hidden">${e(m.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ebeae4"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px">
<tr><td bgcolor="#0d0d0d" style="padding:32px 32px 30px;border-radius:14px 14px 0 0"><img src="${e(site)}/brand/fm-logo-mail.png" width="180" alt="FrameMind AI Studio" style="display:block;width:180px;height:auto;border:0;color:#f5f4f0;${FONT}font-size:18px;font-weight:700">
<h1 style="margin:30px 0 0;${FONT}font-size:34px;line-height:40px;font-weight:800;letter-spacing:-.8px;color:#f5f4f0">${e(m.title)}${m.highlight ? ` <span style="color:#c8f135">${e(m.highlight)}</span>` : ""}</h1></td></tr>
${facts.length ? `<tr><td bgcolor="#c8f135" style="padding:20px 32px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${facts.map(([k, v]) => `<tr><td width="92" valign="top" style="padding:0 0 12px;${FONT}font-size:14px;line-height:24px;color:#0d0d0d">${e(k)}</td><td valign="top" style="padding:0 0 12px;${FONT}font-size:16px;line-height:24px;font-weight:700;color:#0d0d0d">${e(v)}</td></tr>`).join("")}</table></td></tr>` : ""}
<tr><td bgcolor="#ffffff" style="padding:32px 32px 12px">${m.paras.map(para).join("")}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:12px 0 28px"><tr><td bgcolor="#0d0d0d" style="border-radius:8px"><a href="${e(m.button.url)}" style="display:inline-block;padding:15px 28px;${FONT}font-size:16px;font-weight:700;color:#c8f135;text-decoration:none">${e(m.button.text)}</a></td></tr></table>
${m.steps ? `<h2 style="margin:0 0 14px;${FONT}font-size:22px;line-height:28px;font-weight:800;color:#0d0d0d">${e(m.steps.title)}</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${m.steps.items.map((s, i) => `<tr><td width="30" valign="top" style="padding:0 0 12px;${FONT}font-size:16px;line-height:25px;font-weight:700;color:#0d0d0d">${i + 1}.</td><td valign="top" style="padding:0 0 12px;${FONT}font-size:16px;line-height:25px;color:#3a3a38">${e(s)}</td></tr>`).join("")}</table>` : ""}
${m.signer ? `<p style="margin:14px 0 20px;${FONT}font-size:16px;line-height:24px;color:#0d0d0d"><b>${e(m.signer.name)}</b><br><span style="font-size:14px;color:#5f5e59">${e([m.signer.title, "FrameMind AI Studio"].filter(Boolean).join(", "))}</span></p>` : ""}</td></tr>
<tr><td bgcolor="#f5f4f0" style="padding:20px 32px 22px;border-radius:0 0 14px 14px;${FONT}font-size:13px;line-height:20px;color:#5f5e59">${m.note ? `<div style="margin:0 0 14px;word-break:break-word;overflow-wrap:anywhere">${e(m.note)}</div>` : ""}FrameMind AI Studio · Journey of Visionation &amp; Excellence<br><a href="${e(site)}" style="color:#5f5e59">${e(site.replace(/^https?:\/\/(www\.)?/, ""))}</a>${m.replyTo ? ` · ${e(m.replyTo)}` : ""}</td></tr>
</table></td></tr></table></body></html>`;
}
