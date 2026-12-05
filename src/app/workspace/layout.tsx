import { redirect } from "next/navigation";
import { hasSession } from "@/lib/session";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  if (!(await hasSession())) redirect("/");
  return children;
}
