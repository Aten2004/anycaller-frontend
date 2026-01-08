"use client"

import { Button } from "@/components/landing/ui/button"
import Link from "next/link"
import { useLanguage } from "@/contexts/language-context"

export function CTASection() {
  const { t } = useLanguage()

  return (
    <section className="relative py-32 gradient-cta overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <h2 className="text-4xl font-bold text-white text-balance leading-tight md:text-5xl">{t.cta.title}</h2>
          <p className="text-white/90 text-balance leading-relaxed font-medium text-xl">
            {t.cta.subtitle} <br />
            {t.cta.description}
          </p>
          <div className="pt-4">
            <Link href="/contact">
              <Button
                size="lg"
                className="bg-white text-foreground hover:bg-white/90 rounded-full px-8 text-base font-semibold shadow-xl hover:shadow-2xl transition-all hover:scale-105"
              >
                {t.cta.button}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-white/10 via-transparent to-transparent pointer-events-none" />
    </section>
  )
}
