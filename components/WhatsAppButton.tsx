import Image from "next/image";
import { brand, createWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export const whatsappIcon = "/icons/whatsapp.svg";

export function WhatsAppButton({
  message,
  className,
  tone = "ink",
  children = "Book on WhatsApp",
}: {
  message?: string;
  className?: string;
  tone?: "ink" | "white";
  children?: React.ReactNode;
}) {
  return (
    <a
      href={message ? createWhatsAppUrl(message) : brand.whatsapp}
      target="_blank"
      rel="noreferrer"
      className={cn("btn", tone === "white" ? "btn-white" : "btn-ink", className)}
    >
      <Image src={whatsappIcon} alt="" width={20} height={20} className="h-5 w-5 shrink-0" />
      {children}
    </a>
  );
}
