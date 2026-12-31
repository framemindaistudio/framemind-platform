/**
 * Documents to Sign by email: the email that sends a paper's private link, and the reminders for unsigned papers.
 * Reminders go out with the morning run (src/app/api/cron/digest).
 */
import "server-only";
import { templateById } from "@/lib/sign/catalog";
import { companyOf, contextOf, type SignDoc } from "@/lib/sign/context";
import { MAX_REMINDERS, reminderDue, shareOf } from "@/lib/sign/share";
import { plainDate } from "@/lib/sign/text";
import type { SignTemplate } from "@/lib/sign/types";
import { site } from "@/lib/site";
import { mailReady, sendMail } from "./mail";
import { brandedMail } from "./mail-design";
import { listRecords, readSettings, upsertRecord } from "./records";

export const paperUrl = (token: string) => `${site.url.replace(/\/+$/, "")}/papers/${token}`;

/** The email for a paper: its own cover letter, the link, and how to return it signed. */
export function renderPaperMail(doc: SignDoc, template: SignTemplate, o: { url: string; reminder?: number; replyTo?: string; company: ReturnType<typeof companyOf> }) {
  const ctx = contextOf(doc, o.company);
  // the letters are written for a paper sent as a file; this email carries a link to it instead
  const cover = (template.cover?.(ctx) ?? "")
    .trim()
    .replace(/\b(a|A)ttached (is|are)\b/g, (_, a: string, verb: string) => `${a === "A" ? "Here" : "here"} ${verb}`)
    .replace(/\bis attached\b/g, "is ready to open below")
    .replace(/\b(the) attached\b/gi, "$1");
  const signer = (doc.signatories ?? [])[0];
  const due = doc.dueBy ? plainDate(doc.dueBy) : "";
  const name = template.name;
  const subject = o.reminder ? `Reminder: ${name} to sign${due ? `, due ${due}` : ""}` : `${name} from FrameMind, to sign`;
  const opening = o.reminder ? `A gentle reminder: the ${name} we sent is still waiting for your signature${due ? `, and it is due back on ${due}` : ""}.` : "";
  const steps = [
    "Open the paper with the button above and print it on A4 (or save it as a PDF).",
    template.initials ? "Sign the last page and initial every page." : "Sign where your name is printed.",
    `Send it back${due ? ` by ${due}` : ""}: upload the signed copy on the same page (a PDF, or a photo of every page), reply to this email with it, or hand it to us.`,
  ];
  const paras = [opening, ...cover.split(/\n{2,}/)].filter(Boolean);

  const html = brandedMail({
    siteUrl: site.url,
    subject,
    preheader: o.reminder ? opening : `Please read it, sign it and send it back${due ? ` by ${due}` : ""}.`,
    title: name,
    highlight: o.reminder ? "still to sign." : "to sign.",
    facts: [["For", doc.partyName ?? ""], ["Reference", doc.ref ?? ""], ["Return by", due]],
    paras,
    button: { text: "Open the paper", url: o.url },
    steps: { title: "How to sign it", items: steps },
    signer,
    replyTo: o.replyTo,
    note: `This link is for you alone; please do not forward it. If the button does not work, copy this address into your browser: ${o.url}`,
  });

  const text = [
    ...paras,
    "",
    `Open the paper: ${o.url}`,
    "",
    "How to sign it:",
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    "",
    signer ? `${signer.name}${signer.title ? `, ${signer.title}` : ""}` : "",
    "FrameMind AI Studio",
    o.replyTo ?? "",
  ]
    .filter((l, i, a) => l || a[i - 1])
    .join("\n");

  return { subject, html, text };
}

/** The morning run: one reminder to each person whose emailed paper is still unsigned, by the rules in share.ts. */
export async function sendPaperReminders(today: string) {
  if (!mailReady()) return { sent: 0, skipped: "The email service is not connected." };
  const [docs, { settings }] = await Promise.all([listRecords<SignDoc>("signDocs"), readSettings()]);
  const company = companyOf(settings);
  const replyTo = settings.email || site.contact.email;
  let sent = 0;
  const failed: string[] = [];
  for (const doc of docs) {
    const template = templateById(doc.template);
    if (!template || !reminderDue(doc, template, today)) continue;
    const share = shareOf(doc)!;
    const n = share.reminders.length + 1;
    try {
      const mail = renderPaperMail(doc, template, { url: paperUrl(share.token), reminder: n, replyTo, company: doc.company ?? company });
      await sendMail({ to: [share.sentTo!], ...mail, replyTo, once: `paper-${doc.id}-${today}` });
      await upsertRecord("signDocs", { ...doc, share: { ...share, reminders: [...share.reminders, today] } }, "FrameMind HQ (reminder)");
      sent += 1;
    } catch (e) {
      failed.push(`${doc.ref || doc.id}: ${e instanceof Error ? e.message : "failed"}`);
    }
  }
  return { sent, failed, max: MAX_REMINDERS };
}
