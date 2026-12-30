import type { Metadata } from "next";
import { requireUser } from "@/lib/hq/auth";
import { LEADERSHIP } from "@/lib/hq/roles";
import { Internships } from "@/components/hq/internship/Internships";

export const metadata: Metadata = { title: "Internships" };

/** /hq/internships — the founder's side: open projects, review, merge. */
export default async function InternshipsPage() {
  await requireUser(LEADERSHIP);
  return <Internships />;
}
