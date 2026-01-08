"use client"

import { useScrollAnimation } from "@/hooks/use-scroll-animation"

export function StatsSection() {
  const { ref, isVisible } = useScrollAnimation()

  const stats = [
    { value: "99.9%", label: "Uptime Guarantee" },
    { value: "60%", label: "Cost Reduction" },
    { value: "24/7", label: "Availability" },
    { value: "10k+", label: "Calls Handled Daily" },
  ]

  return (
    <section className="py-16 gradient-hero text-background bg-background" ref={ref}>
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
          {stats.map((stat, index) => (
            <div
              key={index}
              className={`text-center ${isVisible ? "animate-scale-in" : "opacity-0"}`}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="text-5xl md:text-6xl font-bold text-white mb-2 hover:scale-110 transition-transform duration-300">
                {stat.value}
              </div>
              <div className="text-lg text-white/90 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
