import type { Metadata } from "next";
import { requireUser } from "@/lib/hq/auth";
import { MyInternship } from "@/components/hq/internship/MyInternship";

export const metadata: Metadata = { title: "My Internship" };

/** /hq/my-internship — a project intern's roadmap, to-dos, repositories and feedback. */
export default async function MyInternshipPage() {
  await requireUser(["intern"]);
  return <MyInternship />;
}
