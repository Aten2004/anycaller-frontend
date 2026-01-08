"use client"

import { useScrollAnimation } from "@/hooks/use-scroll-animation"

export function TrustedBySection() {
  const { ref, isVisible } = useScrollAnimation()
  const companies = ["Salesforce", "Microsoft", "Amazon", "Google", "Meta", "Apple", "IBM", "Oracle", "SAP", "Adobe"]

  return (
    <section className="py-12 bg-white border-y border-gray-100" ref={ref}>
      <div className="container mx-auto px-6">
        <p
          className={`text-center text-sm font-medium text-gray-500 mb-8 uppercase tracking-wider ${
            isVisible ? "animate-fade-in" : "opacity-0"
          }`}
        >
          Trusted by leading SMEs in Thailand
        </p>
        <div className={`relative overflow-hidden ${isVisible ? "animate-fade-in animation-delay-200" : "opacity-0"}`}>
          <div className="flex animate-scroll">
            {[...companies, ...companies].map((company, index) => (
              <div key={index} className="flex-shrink-0 mx-8 flex items-center justify-center">
                <span className="text-2xl font-bold text-gray-900 opacity-40 hover:opacity-70 transition-opacity whitespace-nowrap">
                  {company}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
