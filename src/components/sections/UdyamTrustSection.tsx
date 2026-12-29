import { Container } from "@/components/ui/Container";
import { ClayIcon } from "@/components/ui/ClayIcon";
import { Reveal } from "@/components/ui/Reveal";
import { UDYAM_REGISTRATION } from "@/data/business";

export function UdyamTrustSection() {
  return (
    <section aria-label="Business registration" className="tone-ivory bg-background pb-14 md:pb-20">
      <Container>
        <Reveal className="tone-dusty clay flex flex-col gap-4 rounded-[26px] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 md:max-w-[760px]">
          <div className="flex items-center gap-4">
            <ClayIcon name="security" size={72} className="h-[60px] w-[60px] shrink-0" />
            <div>
              <p className="title text-[19px]">MSME Verified</p>
              <p className="text-[15px] text-ink-soft">Udyam Registration</p>
            </div>
          </div>
          <p className="clay-well rounded-[16px] px-4 py-3 text-center text-[15px] font-semibold sm:px-5">
            <span className="sr-only">Registration ID: </span>
            {UDYAM_REGISTRATION}
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
