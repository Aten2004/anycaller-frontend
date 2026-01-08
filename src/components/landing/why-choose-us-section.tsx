"use client"

import { useScrollAnimation } from "@/hooks/use-scroll-animation"
import { useLanguage } from "@/contexts/language-context"
import { Palette, Database, Target, Shield } from "lucide-react"

export function WhyChooseUsSection() {
  const { ref, isVisible } = useScrollAnimation()
  const { t } = useLanguage()

  const icons = [Palette, Database, Target, Shield]
  const gradients = [
    "from-purple-500 to-pink-500",
    "from-blue-500 to-cyan-500",
    "from-orange-500 to-red-500",
    "from-green-500 to-emerald-500",
  ]

  return (
    <section className="relative py-24 overflow-hidden" ref={ref}>
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900" />
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-10" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <div className={`max-w-4xl mx-auto text-center mb-16 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            {t.whyChooseUs.title}
          </h2>
          <p className="text-xl text-gray-300">{t.whyChooseUs.subtitle}</p>
        </div>

        {/* Features Grid */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {t.whyChooseUs.features.map((feature, index) => {
            const Icon = icons[index]
            const gradient = gradients[index]
            return (
              <div
                key={index}
                className={`group relative bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all duration-500 ${
                  isVisible ? "animate-fade-in-up" : "opacity-0"
                }`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Icon with gradient */}
                <div
                  className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} mb-6 group-hover:scale-110 transition-transform duration-500 shadow-xl`}
                >
                  <Icon className="w-8 h-8 text-white" />
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-white mb-4 leading-tight">{feature.title}</h3>
                <p className="text-lg text-gray-300 mb-6 leading-relaxed">{feature.description}</p>

                {/* Details list */}
                <ul className="space-y-3">
                  {feature.details.map((detail, detailIndex) => (
                    <li key={detailIndex} className="flex items-start space-x-3">
                      <svg
                        className="w-5 h-5 text-emerald-400 mt-1 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-gray-300 leading-relaxed">{detail}</span>
                    </li>
                  ))}
                </ul>

                {/* Hover gradient border */}
                <div
                  className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-500`}
                />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
