import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="tone-dusty flex min-h-[92svh] items-center bg-[linear-gradient(to_bottom_in_oklab,var(--dusty)_60%,var(--ivory))] pb-32 pt-36">
      <Container className="flex flex-col items-center text-center">
        <Image src="/clay/workstation.webp" alt="" width={420} height={420} loading="eager" className="-mb-6 w-[min(72vw,360px)]" />
        <h1 className="display text-[length:clamp(84px,16vw,200px)] !leading-[0.85]">404</h1>
        <h2 className="title mt-6 text-[length:clamp(24px,3.4vw,40px)]">You took a wrong turn in the codebase.</h2>
        <p className="mt-4 max-w-md text-[17px] leading-relaxed text-ink-soft">
          The page you&apos;re looking for doesn&apos;t exist or has been moved to a different route.
        </p>
        <Button asChild size="lg" className="mt-9">
          <Link href="/">
            Back Home
            <ArrowRight className="h-[18px] w-[18px] transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Button>
      </Container>
    </div>
  );
}
