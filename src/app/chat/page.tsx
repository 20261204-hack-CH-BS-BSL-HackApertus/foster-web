import { redirect } from "next/navigation";
import { hasSession } from "@/lib/session";
import ChatView from "@/features/shell/ChatView";

export default async function ChatPage() {
  if (!(await hasSession())) redirect("/");
  return <ChatView />;
}
