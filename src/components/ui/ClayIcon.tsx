import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * The studio's clay icon set: small sculptures rendered offline from the same
 * procedural material and light as the hero (see scripts/clay-studio), so a
 * page full of them costs a few kilobytes and no WebGL.
 */
export type ClayIconName =
  | "ai"
  | "software"
  | "automation"
  | "web"
  | "cloud"
  | "product"
  | "creative"
  | "security"
  | "workflow"
  | "commerce"
  | "brief"
  | "strategy"
  | "launch"
  | "workroom";

/** Decorative: always sits next to the text it illustrates. */
export function ClayIcon({ name, size = 96, eager, className }: { name: ClayIconName; size?: number; eager?: boolean; className?: string }) {
  return (
    <Image
      src={`/clay/${name}.webp`}
      alt=""
      width={size}
      height={size}
      loading={eager ? "eager" : "lazy"}
      className={cn("select-none [filter:drop-shadow(8px_14px_12px_var(--near))]", className)}
      draggable={false}
    />
  );
}
