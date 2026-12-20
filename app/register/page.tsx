import { isRegistrationOpen } from "@/lib/shop-settings";
import RegisterForm from "@/components/register-form";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const registrationOpen = await isRegistrationOpen();
  return <RegisterForm registrationOpen={registrationOpen} />;
}