import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isRegistrationOpen } from "@/lib/shop-settings";
import LoginForm from "@/components/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/");
  }

  const registrationOpen = await isRegistrationOpen();
  return <LoginForm registrationOpen={registrationOpen} />;
}