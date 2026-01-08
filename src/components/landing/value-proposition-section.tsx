"use client"

import { useScrollAnimation } from "@/hooks/use-scroll-animation"
import { useLanguage } from "@/contexts/language-context"
import { Bot, Clock, BarChart3, TrendingDown } from "lucide-react"

export function ValuePropositionSection() {
  const { ref, isVisible } = useScrollAnimation()
  const { t } = useLanguage()

  const icons = [Bot, Clock, BarChart3, TrendingDown]
  const gradients = [
    "from-blue-500 to-cyan-500",
    "from-purple-500 to-pink-500",
    "from-orange-500 to-red-500",
    "from-green-500 to-emerald-500",
  ]

  return (
    <section className="relative py-24 overflow-hidden" ref={ref}>
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-white via-gray-50 to-white" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <div className={`max-w-4xl mx-auto text-center mb-16 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
            {t.valueProposition.title}
          </h2>
          <p className="text-xl md:text-2xl text-gray-600 font-medium">{t.valueProposition.subtitle}</p>
        </div>

        {/* Value Cards Grid */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          {t.valueProposition.cards.map((card, index) => {
            const Icon = icons[index]
            const gradient = gradients[index]
            return (
              <div
                key={index}
                className={`group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-gray-200 ${
                  isVisible ? "animate-fade-in-up" : "opacity-0"
                }`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Icon with gradient background */}
                <div
                  className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient} mb-6 group-hover:scale-110 transition-transform duration-500`}
                >
                  <Icon className="w-8 h-8 text-white" />
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">{card.title}</h3>
                <p className="text-lg text-gray-600 leading-relaxed">{card.description}</p>

                {/* Hover effect gradient border */}
                <div
                  className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
                />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
