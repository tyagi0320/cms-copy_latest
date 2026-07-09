
import LandingNavbar from "../components/Landing/LandingNavbar";
import HeroSection from "../components/Landing/HeroSection";
import TrustMetrics from "../components/Landing/TrustMetrics";
import FeaturesGrid from "../components/Landing/FeaturesGrid";
import WorkflowSection from "../components/Landing/WorkflowSection";
import TestimonialsSection from "../components/Landing/TestimonialsSection";
import FAQSection from "../components/Landing/FAQSection";
import CTASection from "../components/Landing/CTASection";
import Footer from "../components/Landing/Footer";

export default function LandingPage() {
  return (
    <>
      <LandingNavbar />
      <HeroSection />
      <TrustMetrics />
      <FeaturesGrid />
      <WorkflowSection />
      <TestimonialsSection />
      <FAQSection />
      <CTASection />
      <Footer />
    </>
  );
}
