import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import CapabilitiesSection from '@/components/CapabilitiesSection';
import SelectedWorkShort from '@/components/SelectedWorkShort';
import EngineeringNotes from '@/components/EngineeringNotes';
import Experience from '@/components/Experience';
import WorkflowStatement from '@/components/WorkflowStatement';
import FinalCTA from '@/components/FinalCTA';
import Footer from '@/components/Footer';
import MobileStickyCTA from '@/components/MobileStickyCTA';

export default function Home() {
  return (
    <div className="site-wrapper">
      {/* 1. Navigation */}
      <Navbar />

      <main>
        {/* 2. Hero */}
        <Hero />

        {/* 3. Short Capabilities Section */}
        <CapabilitiesSection />

        {/* 4. Small Selected-Work Section (Dark contrast section) */}
        <SelectedWorkShort />

        {/* 5. Engineering decisions and technical trade-offs */}
        <EngineeringNotes />

        {/* 6. Current industry experience */}
        <Experience />

        {/* 7. Very Short Existing-Workflow Statement */}
        <WorkflowStatement />

        {/* 8. Final CTA */}
        <FinalCTA />
      </main>

      {/* 9. Footer */}
      <Footer />
      <MobileStickyCTA />
    </div>
  );
}
