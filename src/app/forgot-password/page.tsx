import { Hero } from "@/components/ui";
import { ForgotForm } from "@/components/AuthForms";

export const metadata = { title: "Set or reset your password" };

export default function Forgot() {
  return (
    <>
      <Hero eyebrow="Account" title="Set or reset your password" lede="Moving over from the MyPA Network, or forgot your password? Enter your email and we'll send you a link." />
      <section><div className="wrap" style={{ maxWidth: 520 }}><ForgotForm /></div></section>
    </>
  );
}
