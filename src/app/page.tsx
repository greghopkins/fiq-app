import { redirect } from "next/navigation";

/* Temporary: the Libraries home lands here in M3. Until then, / shows the
 * design-language reference so the M0 parity check has a real target. */
export default function Home() {
  redirect("/design-language");
}
