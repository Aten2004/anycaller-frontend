"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { Header } from "@/components/landing/header"
import { Footer } from "@/components/landing/Footer"
import { Button } from "@/components/landing/ui/button"
import { Input } from "@/components/landing/ui/input"
import { Textarea } from "@/components/landing/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/landing/ui/select"
import { useScrollAnimation } from "@/hooks/use-scroll-animation"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft, Loader2 } from "lucide-react"

export default function ContactPage() {
  const { ref, isVisible } = useScrollAnimation()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    platform: "",
    detail: "",
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message')
      }

      // Success toast
      toast({
        title: "Message sent successfully! 🎉",
        description: "We'll get back to you as soon as possible.",
        variant: "default",
      })

      // Reset form
      setFormData({
        name: "",
        company: "",
        email: "",
        phone: "",
        platform: "",
        detail: "",
      })
    } catch (error) {
      // Error toast
      toast({
        title: "Failed to send message",
        description: error instanceof Error ? error.message : "Please try again later.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-purple-50/30 relative overflow-hidden">
      {/* Decorative gradient orbs */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-gradient-to-br from-orange-400/20 to-pink-400/20 rounded-full blur-3xl" />

      <Header />

      <main className="pt-32 pb-20 relative z-10">
        <div className="container mx-auto px-6">
          <Link
            href="/"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 group"
          >
            <ArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to home
          </Link>

          <div ref={ref} className={`max-w-5xl mx-auto ${isVisible ? "animate-fade-in-up" : "opacity-0"}`}>
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-6xl font-bold text-balance leading-tight bg-gradient-to-r from-purple-600 via-red-400 to-orange-500 bg-clip-text text-transparent mb-4">
                Let's Connect
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Share a few details and we&#39;ll reach out to help you get started with ANYCALL
              </p>
            </div>

            {/* Form Card */}
            <div className={`${isVisible ? "animate-scale-in animation-delay-200" : "opacity-0"}`}>
              <form
                onSubmit={handleSubmit}
                className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 md:p-12 space-y-6 max-w-2xl mx-auto"
              >
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Your Name</label>
                    <Input
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      className="bg-gray-50/50 border-gray-200 focus:border-blue-500 rounded-xl h-12 transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Company</label>
                    <Input
                      placeholder="Your Company"
                      value={formData.company}
                      onChange={(e) => handleChange("company", e.target.value)}
                      className="bg-gray-50/50 border-gray-200 focus:border-blue-500 rounded-xl h-12 transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <Input
                      type="email"
                      placeholder="john@company.com"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      className="bg-gray-50/50 border-gray-200 focus:border-blue-500 rounded-xl h-12 transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Phone Number</label>
                    <Input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={formData.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      className="bg-gray-50/50 border-gray-200 focus:border-blue-500 rounded-xl h-12 transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Platform Interest</label>
                  <Select onValueChange={(value) => handleChange("platform", value)}>
                    <SelectTrigger className="bg-white border-gray-200 focus:border-blue-500 rounded-xl h-12">
                      <SelectValue placeholder="Select a platform" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="any-call">ANY CALL</SelectItem>
                      <SelectItem value="any-chat">ANY Chat</SelectItem>
                      <SelectItem value="any-sms">ANY SMS</SelectItem>
                      <SelectItem value="all">All Platforms</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Detail</label>
                  <Textarea
                    placeholder="Tell us about your needs and how we can help..."
                    value={formData.detail}
                    onChange={(e) => handleChange("detail", e.target.value)}
                    className="bg-gray-50/50 border-gray-200 focus:border-blue-500 rounded-xl min-h-[120px] resize-none transition-all"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r gradient-cta text-white rounded-xl h-12 font-semibold text-base shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Submit Request"
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}