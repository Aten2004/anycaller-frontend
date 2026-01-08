"use client"

import { useScrollAnimation } from "@/hooks/use-scroll-animation"
import { useLanguage } from "@/contexts/language-context"
import { UtensilsCrossed, Heart, GraduationCap, ShoppingBag, Building2 } from "lucide-react"

export function UseCasesSection() {
  const { ref, isVisible } = useScrollAnimation()
  const { t } = useLanguage()

  const icons = [UtensilsCrossed, Heart, GraduationCap, ShoppingBag, Building2]
  const gradients = [
    "from-orange-500 to-red-500",
    "from-pink-500 to-rose-500",
    "from-blue-500 to-cyan-500",
    "from-purple-500 to-indigo-500",
    "from-green-500 to-emerald-500",
  ]

  return (
    <section className="relative py-24 overflow-hidden" ref={ref}>
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-gray-50" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <div className={`max-w-4xl mx-auto text-center mb-16 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">{t.useCases.title}</h2>
          <p className="text-xl text-gray-600">{t.useCases.subtitle}</p>
        </div>

        {/* Use Cases Grid */}
        <div className="max-w-7xl mx-auto space-y-8">
          {t.useCases.cards.map((useCase, index) => {
            const Icon = icons[index]
            const gradient = gradients[index]
            return (
              <div
                key={index}
                className={`group relative bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 ${
                  isVisible ? "animate-fade-in-up" : "opacity-0"
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="grid md:grid-cols-[200px_1fr] gap-8 p-8 md:p-10">
                  {/* Icon Side */}
                  <div className="flex flex-col items-center md:items-start space-y-4">
                    <div
                      className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br ${gradient} group-hover:scale-110 transition-transform duration-500 shadow-lg`}
                    >
                      <Icon className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 text-center md:text-left">{useCase.title}</h3>
                  </div>

                  {/* Content Side */}
                  <div className="space-y-4">
                    <p className="text-xl font-semibold text-gray-800 leading-relaxed">{useCase.subtitle}</p>
                    <p className="text-lg text-gray-600 leading-relaxed">{useCase.description}</p>
                  </div>
                </div>

                {/* Hover gradient overlay */}
                <div
                  className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
                />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
