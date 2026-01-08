"use client"

import { Globe, Clock, DollarSign, BarChart3, Shield } from "lucide-react"
import { useScrollAnimation } from "@/hooks/use-scroll-animation"

const features = [
  {
    icon: Globe,
    title: "Conversational agents that speak",
    subtitle: "Multi-language Support",
  },
  {
    icon: BarChart3,
    title: "Agents that deeply understand your business",
    subtitle: "powered by your knowledge base",
  },
  {
    icon: Clock,
    title: "24/7 Availability",
    subtitle: "",
  },
  {
    icon: DollarSign,
    title: "Cost Efficiency",
    subtitle: "",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard & Insights",
    subtitle: "",
  },
  {
    icon: Shield,
    title: "Data Privacy & Security",
    subtitle: "",
  },
]

export function FeaturesSection() {
  const { ref, isVisible } = useScrollAnimation()

  return (
    <section className="py-16 bg-muted/30" ref={ref}>
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon
              const delay = `animation-delay-${index * 200}`
              return (
                <div
                  key={index}
                  className={`bg-card border border-border rounded-3xl p-8 hover:shadow-lg transition-all hover:-translate-y-1 hover:scale-105 duration-300 ${
                    isVisible ? `animate-fade-in-up ${delay}` : "opacity-0"
                  }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-foreground/5 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-foreground" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold mb-1 text-foreground text-balance">{feature.title}</h3>
                  {feature.subtitle && <p className="text-sm text-muted-foreground text-balance">{feature.subtitle}</p>}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
