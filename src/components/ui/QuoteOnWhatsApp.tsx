import { FaWhatsapp } from "react-icons/fa6";
import { Button, type ButtonProps } from "@/components/ui/Button";
import { QUOTE_WHATSAPP } from "@/data/business";
import { cn } from "@/lib/utils";

/** Opens the studio's quotation chat with the message already written. */
export function QuoteOnWhatsApp({ label = "Get a quotation on WhatsApp", className, ...props }: { label?: string } & Pick<ButtonProps, "variant" | "size" | "className">) {
  return (
    <Button asChild {...props} className={cn("h-auto min-h-12 whitespace-normal py-3 text-center leading-tight", className)}>
      <a href={QUOTE_WHATSAPP.href} target="_blank" rel="noopener noreferrer">
        <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
        {label}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </Button>
  );
}
