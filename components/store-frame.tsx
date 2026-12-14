import { Session } from "next-auth";
import Header from "@/components/header";

export default function StoreFrame({
  session,
  overlay = false,
  children,
}: {
  session: Session | null;
  overlay?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <Header session={session} overlay={overlay} />
      <div className={overlay ? "" : "lg:pl-[7.25rem]"}>{children}</div>
    </div>
  );
}
