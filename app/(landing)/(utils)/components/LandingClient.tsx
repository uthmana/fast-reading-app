import Audience from "./sections/audience";
import CTA from "./sections/CTA";
import FAQ from "./sections/faq";
import FastReading from "./sections/fastReading";
import Features from "./sections/features";
import ForInstitutions from "./sections/forInstitutions";
import Hero from "./sections/hero";
import HowItWorks from "./sections/howItWorks";
import Safety from "./sections/safety";
import Teachers from "./sections/teachers";

// Server component: sections render on the server; only the interactive
// pieces (Reveal, HeroVisual, video facade) are client components.
export default function LandingClient() {
  return (
    <div className="w-full">
      <Hero />
      <FastReading />
      <Features />
      <HowItWorks />
      <Audience />
      <ForInstitutions />
      <Teachers />
      <Safety />
      <FAQ />
      <CTA />
    </div>
  );
}
