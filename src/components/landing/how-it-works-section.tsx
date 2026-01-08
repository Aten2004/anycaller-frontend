"use client"

import { Briefcase, Bot, PhoneCall } from "lucide-react"
import { useScrollAnimation } from "@/hooks/use-scroll-animation"

export function HowItWorksSection() {
  const { ref, isVisible } = useScrollAnimation()

  const steps = [
  {
    icon: Briefcase,
    title: "Select Your Service",
    description:
      "Pick the type of business call you want — inquiries, bookings, or support. Anycaller adapts to your needs.",
    gradient: "from-blue-400 to-purple-400",
  },
  {
    icon: Bot,
    title: "Create Your AI Agent",
    description:
      "Set your AI caller’s voice, tone, and common responses — so it sounds just like your team.",
    gradient: "from-purple-400 to-pink-400",
  },
  {
    icon: PhoneCall,
    title: "Set Up Your Phone Number",
    description:
      "Connect and verify your business number — then start receiving and making AI-powered calls instantly.",
    gradient: "from-pink-400 to-orange-400",
  },
];

  return (
    <section className="relative py-16 bg-white overflow-hidden" ref={ref}>
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white opacity-50" />

      <div className="container mx-auto px-6 relative z-10">
        <div className={`max-w-4xl mx-auto text-center mb-20 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
          <h2 className="font-bold text-gray-900 mb-6 text-balance text-5xl tracking-normal">
            How to setup ANYCALL?
          </h2>
          <p className="text-xl leading-relaxed md:text-lg text-muted-foreground font-normal">
            Three simple steps to transform your SME with corporate-level call center
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`relative group ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}
              style={{ animationDelay: `${(index + 1) * 200}ms` }}
            >
              {/* Connecting line */}
              {index < 2 && (
                <div className="absolute top-24 left-1/2 w-full h-1 bg-gradient-to-r from-purple-200 via-purple-300 to-transparent -z-10 hidden md:block" />
              )}

              {/* Card */}
              <div className="bg-white rounded-3xl p-10 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 h-full flex flex-col items-center text-center group-hover:-translate-y-2">
                {/* Icon with gradient background */}
                <div
                  className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center mb-8 shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}
                >
                  <step.icon className="w-12 h-12 text-white" strokeWidth={2.5} />
                </div>

                {/* Step number */}
                <div className="text-sm font-bold text-gray-400 mb-3 tracking-wider">STEP {index + 1}</div>

                {/* Title */}
                <h3 className="text-2xl font-bold text-gray-900 mb-5 text-balance md:text-2xl">{step.title}</h3>

                {/* Description */}
                <p className="text-gray-600 leading-relaxed text-sm">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
    // </CHANGE>
  )
}
