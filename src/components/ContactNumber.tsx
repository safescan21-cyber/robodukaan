import { STORE } from "@/lib/constants";
import { mailHref } from "@/lib/mail-link";

// WhatsApp logo and phone icon, shared by every place that shows the shop's number.
// blink: the logo pulses (stops for visitors who turn off animations in their device settings).
export function WhatsAppIcon({ className = "h-4 w-4", blink = true }: { className?: string; blink?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} shrink-0 fill-current${blink ? " wa-blink" : ""}`}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z" />
    </svg>
  );
}

export function PhoneIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}

export function MailIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 6-10 7L2 6" />
    </svg>
  );
}

export const telHref = () => `tel:${STORE.phone.replace(/[^\d+]/g, "")}`;
export const waHref = (text?: string) => `https://wa.me/${STORE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

// The shop's number with the green WhatsApp logo attached: logo + number open the WhatsApp chat,
// the phone icon beside it calls, the mail icon opens an email to the shop. Hidden when STORE.phone / STORE.whatsapp in lib/constants.ts are empty.
export function ContactNumber({ className = "", iconClass = "h-4 w-4" }: { className?: string; iconClass?: string }) {
  if (!STORE.phone && !STORE.whatsapp) return null;
  const shown = STORE.phone || `+${STORE.whatsapp}`;
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {STORE.whatsapp ? (
        <a href={waHref()} target="_blank" rel="noopener noreferrer" title="Chat on WhatsApp" className="inline-flex items-center gap-1.5 hover:underline">
          <span className="wa-blink inline-flex items-center justify-center rounded-full bg-[#25D366] p-0.5 text-white"><WhatsAppIcon className={iconClass} blink={false} /></span>
          <span dir="ltr">{shown}</span>
        </a>
      ) : (
        <span dir="ltr">{shown}</span>
      )}
      {STORE.phone && (
        <a href={telHref()} title={`Call ${STORE.phone}`} aria-label={`Call ${STORE.phone}`} className="inline-flex items-center justify-center rounded-full p-1 hover:bg-white/10">
          <PhoneIcon className={iconClass} />
        </a>
      )}
      {STORE.email && (
        <a href={mailHref()} title={`Email ${STORE.email}`} aria-label={`Email ${STORE.email}`} className="inline-flex items-center justify-center rounded-full p-1 hover:bg-white/10">
          <MailIcon className={iconClass} />
        </a>
      )}
    </span>
  );
}
