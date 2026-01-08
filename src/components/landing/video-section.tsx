"use client"

import { useScrollAnimation } from "@/hooks/use-scroll-animation"

export function VideoSection() {
  const { ref, isVisible } = useScrollAnimation()

  return (
    <section id="video-section" className="py-16 bg-background" ref={ref}>
      <div className="container mx-auto px-6">
        <div className={`max-w-4xl mx-auto text-center mb-12 ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-balance">See ANYCALL in Action</h2>
          <p className="text-lg text-muted-foreground text-balance">
            Watch how our AI-powered call center transforms customer conversations
          </p>
        </div>

        <div className={`max-w-4xl mx-auto ${isVisible ? "animate-scale-in animation-delay-200" : "opacity-0"}`}>
          <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-orange-500/10 backdrop-blur-sm border border-border/50 hover:scale-105 transition-transform duration-500">
            <iframe
              className="absolute inset-0 w-full h-full"
              src="https://www.youtube.com/embed/HcNQ1lFpBo0"
              title="ANY CALL Demo Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  )
}
