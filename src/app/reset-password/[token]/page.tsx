import { Hero } from "@/components/ui";
import { ResetForm } from "@/components/AuthForms";

export const metadata = { title: "Choose a password" };

export default function Reset({ params }: { params: { token: string } }) {
  return (
    <>
      <Hero eyebrow="Account" title="Choose a password" />
      <section><div className="wrap" style={{ maxWidth: 520 }}><ResetForm token={params.token} /></div></section>
    </>
  );
}
