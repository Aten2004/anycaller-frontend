import { Header } from "@/components/landing/header"
import { HeroSection } from "@/components/landing/hero-section"
import { ValuePropositionSection } from "@/components/landing/value-proposition-section"
import { UseCasesSection } from "@/components/landing/use-cases-section"
import { WhyChooseUsSection } from "@/components/landing/why-choose-us-section"
import { FAQSection } from "@/components/landing/faq-section"
import { CTASection } from "@/components/landing/cta-section"
import { Footer } from "@/components/landing/Footer"
import { VideoSection } from "@/components/landing/video-section"

export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <HeroSection />
      <ValuePropositionSection />
      <VideoSection />
      <UseCasesSection />
      <WhyChooseUsSection />
      <FAQSection />
      <CTASection />
      <Footer />
    </main>
  )
}