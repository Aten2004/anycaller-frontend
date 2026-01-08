"use client"

import { useLanguage } from "@/contexts/language-context"
import { Button } from "@/components/landing/ui/button"
import { Globe } from "lucide-react"

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage()

  return (
    <div className="flex items-center gap-2">
      <Globe className="w-4 h-4 text-gray-600" />
      <div className="flex items-center gap-1 bg-gray-100 rounded-full p-1">
        <button
          onClick={() => setLanguage("en")}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
            language === "en"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          EN
        </button>
        <button
          onClick={() => setLanguage("th")}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
            language === "th"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          ไทย
        </button>
      </div>
    </div>
  )
}
