import { STORE } from "./constants";

// "Email us" links: open the visitor's own mail app with the shop's address, a subject and a short
// form to fill in. Asking for the company and GST number up front helps sort real buyers from fake ones.
export const MAIL_SUBJECT = "PCB repair / quote enquiry";

const MAIL_BODY = [
  "Hi PCBDukaan,",
  "",
  "Name:",
  "Company:",
  "GST number (if any):",
  "Mobile:",
  "What I need:",
  "",
].join("\n");

export function mailHref(subject: string = MAIL_SUBJECT, extra?: string) {
  if (!STORE.email) return "";
  const body = extra ? `${MAIL_BODY}${extra}\n` : MAIL_BODY;
  return `mailto:${STORE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
