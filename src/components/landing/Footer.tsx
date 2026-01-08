import Link from "next/link"
import Image from "next/image"
import { Mail, Linkedin, Instagram } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-white border-t border-border py-8 relative z-20">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="relative w-24 h-12">
              <Image src="/Full_C1.png" alt="ANY Logo2" fill className="object-contain" />
            </div>
          </Link>

          <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
            <Link href="#platform" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Platform
            </Link>
            <Link href="#resource" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Resource
            </Link>
            <Link href="#any-chat" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              ANY Chat
            </Link>
            <Link href="#any-sms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              ANY SMS
            </Link>
            <Link href="#use-cases" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Use cases
            </Link>
            <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Contact us
            </Link>
          </nav>
        </div>

        <div className="flex flex-col gap-4 mb-8 pb-8 border-b border-border text-center items-start">
          <div className="flex items-center gap-6">
            <a
              href="mailto:any.ai.team@gmail.com"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
            >
              <Mail className="h-5 w-5 group-hover:scale-110 transition-transform" />
            </a>
            <a
              href="https://www.linkedin.com/company/any-ai-thailand/?viewAsMember=true"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <Linkedin className="h-5 w-5 hover:scale-110 transition-transform" />
            </a>
            <a
              href="https://www.instagram.com/any.ai.thailand/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <Instagram className="h-5 w-5 hover:scale-110 transition-transform" />
            </a>
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} ANY. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
