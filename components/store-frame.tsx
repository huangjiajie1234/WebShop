import { Session } from "next-auth";
import Header from "@/components/header";
import PreviewNotice from "@/components/preview-notice";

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
      <div className={overlay ? "" : "lg:pl-[7.25rem]"}>
        <PreviewNotice className="hidden border-b border-neutral-200 lg:block" />
        {children}
      </div>
    </div>
  );
}
