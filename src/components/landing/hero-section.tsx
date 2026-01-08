"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/landing/ui/button"
import { ArrowRight, Play } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

export function HeroSection() {
  const { t } = useLanguage()

  const scrollToVideo = () => {
    const videoSection = document.getElementById("video-section")
    if (videoSection) {
      videoSection.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  }

  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden pt-16">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <Image src="/bg-gradient.png" alt="Hero background" fill className="object-cover" priority />
        {/* Overlay for better text readability */}
        <div className="absolute inset-0" />
      </div>

      <div className="container mx-auto px-6 py-12 flex flex-col items-center text-center relative z-10">
        <div className="max-w-4xl mx-auto space-y-8 mb-12">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white text-balance animate-fade-in-up">
            {t.hero.title}
          </h1>
          <p className="text-xl md:text-3xl font-medium text-white/95 text-balance leading-relaxed animate-fade-in-up animation-delay-200">
            {t.hero.subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8 animate-fade-in-up animation-delay-400">
            <Link href="/contact">
              <Button
                size="lg"
                className="bg-white text-gray-900 hover:bg-white/90 text-lg px-8 py-6 rounded-full font-semibold shadow-xl hover:scale-105 transition-transform duration-300"
              >
                {t.hero.cta.trial}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>

            <Button
              size="lg"
              variant="outline"
              onClick={scrollToVideo}
              className="border-2 border-white text-white hover:bg-white/10 text-lg px-8 py-6 rounded-full font-semibold backdrop-blur-sm bg-transparent hover:scale-105 transition-all duration-300 group"
            >
              <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
              {t.hero.cta.demo}
            </Button>
          </div>
        </div>

        <div className="relative w-full max-w-md mx-auto mt-8 animate-float animation-delay-600">
          <div className="relative aspect-[9/16] w-full max-w-[320px] mx-auto animate-scale-in animation-delay-800">
            <Image
              src="/ios-17-iphone-15-pro-phone-conference-call-info-magnifier.png"
              alt="ANY CALL mobile interface showing conversation with Fabian Engler"
              fill
              className="object-contain drop-shadow-2xl"
              priority
            />
          </div>
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/20 pointer-events-none z-10" />
    </section>
  )
}
