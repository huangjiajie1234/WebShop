import { isRegistrationOpen } from "@/lib/shop-settings";
import LoginForm from "@/components/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const registrationOpen = await isRegistrationOpen();
  return <LoginForm registrationOpen={registrationOpen} />;
}