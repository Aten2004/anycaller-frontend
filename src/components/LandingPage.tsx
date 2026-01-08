'use client';

import React, { useState, useEffect } from 'react';
import { Navigation } from './landing/Navigation';
import { Hero } from './landing/Hero';
import { Stats } from './landing/Stats';
import { HowItWorks } from './landing/HowItWorks';
import { Features } from './landing/Features';
import { Pricing } from './landing/Pricing';
import { FAQ } from './landing/FAQ';
import { About } from './landing/About';
import { Benefits } from './landing/Benefits';
import { Contact } from './landing/Contact';
import { Footer } from './landing/Footer';

export default function LandingPage() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50"
      style={{ fontFamily: "'Inter', 'Kanit', sans-serif" }}
    >
      <Navigation />
      <Hero isVisible={isVisible} />
      <Stats isVisible={isVisible} />
      <HowItWorks activeStep={activeStep} setActiveStep={setActiveStep} />
      <Features />
      <FAQ openFaq={openFaq} setOpenFaq={setOpenFaq} />
      <Benefits />
      <Contact />
      <Footer />
    </div>
  );
}
