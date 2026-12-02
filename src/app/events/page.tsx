import { redirect } from "next/navigation";

/** Events and Education are one page now. Old links to /events land on its upcoming webinars. */
export default function Events() {
  redirect("/education#live");
}
