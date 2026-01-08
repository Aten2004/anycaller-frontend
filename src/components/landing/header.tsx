"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/landing/ui/button"
import { LanguageToggle } from "@/components/landing/language-toggle"

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-border/40">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative w-24 h-12">
            <Image src="/Full_C1.png" alt="ANY Logo" fill className="object-contain leading-7" />
          </div>
          <span className="text-xl font-semibold tracking-tight">{""}</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <LanguageToggle />
          <Link
            href="/contact"
            className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
          >
            Contact us
          </Link>
        </nav>

        <Link href="/contact">
          <Button className="bg-black text-white hover:bg-black/90 rounded-full px-6" size="sm">
            Early adopter
          </Button>
        </Link>
      </div>
    </header>
  )
}