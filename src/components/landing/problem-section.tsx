"use client"

import { useScrollAnimation } from "@/hooks/use-scroll-animation"
import Image from "next/image"

export function ProblemSection() {
  const { ref, isVisible } = useScrollAnimation()

  const problems = [
    {
      title: "Overwhelmed by call volume?",
      description: "You're not alone. Many SMEs struggle with managing high call volumes during peak hours.",
      image:
        "https://media.istockphoto.com/id/1820067963/photo/waiter-phone-call-and-tablet-for-restaurant-communication-online-management-or-customer.jpg?s=612x612&w=0&k=20&c=dWCe64uQXKY9cS5OC-cHLVO753X6EjwKyTCCNbdVv9Q=",
      size: "large",
    },
    {
      title: "Missing important calls?",
      description: "Lost opportunities hurt. We understand the frustration of missed customer calls.",
      image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-4fAqiTl3NppRDeOHa6GnO3glZstsJt.png",
      size: "medium",
    },
    {
      title: "High operational costs?",
      description: "Hiring and training staff is expensive. Many businesses face the same challenge.",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUJt3FBeAc1-ymL-GLLKVkv8eBqF6qWqDSwg&s",
      size: "medium",
    },
    {
      title: "After-hours support gaps?",
      description: "Customers call 24/7, but you can't be available all the time. We get it.",
      image:
        "https://media.istockphoto.com/id/1130208883/photo/sorry-we-are-closed-sign-board-hanging-on-door-of-cafe.jpg?s=612x612&w=0&k=20&c=kerDaAKacVbAkgnhYfNQ-WMhwcANgbi4RFceXKd5yCs=",
      size: "medium",
    }
    ,
    {
      title: "Inconsistent service quality?",
      description: "Maintaining quality across all interactions is tough when you're scaling.",
      image: "/customer-service-quality-rating-stars.jpg",
      size: "small",
    },
  ]

  return (
    <section className="relative py-16 overflow-hidden" ref={ref}>
      {/* Gradient background similar to hero */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-orange-50 opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />

      <div className="container mx-auto px-6 relative z-10">
        {/* Header */}
        <div className={`max-w-4xl mx-auto text-center mb-20 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
          <h2 className="font-bold text-gray-900 mb-6 text-balance text-5xl tracking-tight leading-tight md:text-5xl">
            You're not alone in this
          </h2>
          <p className="text-xl md:text-2xl text-gray-700 leading-relaxed max-w-3xl mx-auto font-medium">
            {"Thousands of SMEs face these call center challenges every day"}
          </p>
           <p className="text-xl text-gray-700 leading-relaxed max-w-3xl mx-auto font-medium md:text-xl">
            {"We understand your pain points"}
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Large featured card - spans 2 columns */}
            <div
              className={`lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-white/50 group ${
                isVisible ? "animate-fade-in-up" : "opacity-0"
              }`}
              style={{ animationDelay: "0ms" }}
            >
              <div className="p-10 lg:p-12 flex flex-col h-full">
                <div className="flex-1 mb-8">
                  <h3 className="font-bold text-gray-900 mb-5 text-balance text-2xl">
                    {problems[0].title}
                  </h3>
                  <p className="text-gray-700 leading-relaxed text-lg">{problems[0].description}</p>
                </div>
                <div className="relative h-72 lg:h-96 rounded-2xl overflow-hidden group-hover:scale-[1.02] transition-transform duration-500 shadow-xl">
                  <Image
                    src={problems[0].image || "/placeholder.svg"}
                    alt={problems[0].title}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Medium card - Missed calls with actual notification image */}
            <div
              className={`bg-white/80 backdrop-blur-sm rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-white/50 group ${
                isVisible ? "animate-fade-in-up" : "opacity-0"
              }`}
              style={{ animationDelay: "150ms" }}
            >
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={problems[1].image || "/placeholder.svg"}
                  alt={problems[1].title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-8">
                <h3 className="font-bold text-gray-900 mb-4 text-xl">{problems[1].title}</h3>
                <p className="text-gray-700 leading-relaxed text-lg">{problems[1].description}</p>
              </div>
            </div>

            {/* Medium card */}
            <div
              className={`bg-white/80 backdrop-blur-sm rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-white/50 group ${
                isVisible ? "animate-fade-in-up" : "opacity-0"
              }`}
              style={{ animationDelay: "300ms" }}
            >
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={problems[2].image || "/placeholder.svg"}
                  alt={problems[2].title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-8">
                <h3 className="font-bold text-gray-900 mb-4 text-xl">{problems[2].title}</h3>
                <p className="text-gray-700 leading-relaxed text-lg">{problems[2].description}</p>
              </div>
            </div>

            {/* Wide card - spans 2 columns */}
            <div
              className={`lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-white/50 group ${
                isVisible ? "animate-fade-in-up" : "opacity-0"
              }`}
              style={{ animationDelay: "450ms" }}
            >
              <div className="grid md:grid-cols-2 h-full">
                <div className="p-10 flex flex-col justify-center">
                  <h3 className="font-bold text-gray-900 mb-5 text-2xl">{problems[3].title}</h3>
                  <p className="text-gray-700 leading-relaxed text-lg">{problems[3].description}</p>
                </div>
                <div className="relative h-72 md:h-full">
                  <Image
                    src={problems[3].image || "/placeholder.svg"}
                    alt={problems[3].title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

            {/* Last card */}
            {/* <div
              className={`bg-white/80 backdrop-blur-sm rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-white/50 group ${
                isVisible ? "animate-fade-in-up" : "opacity-0"
              }`}
              style={{ animationDelay: "600ms" }}
            >
              <div className="relative h-56 overflow-hidden">
                <Image
                  src={problems[4].image || "/placeholder.svg"}
                  alt={problems[4].title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-8">
                <h3 className="font-bold text-gray-900 mb-4 text-xl">{problems[4].title}</h3>
                <p className="text-gray-700 leading-relaxed text-lg">{problems[4].description}</p>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </section>
  )
}
