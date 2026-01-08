import { LucideIcon } from 'lucide-react';

export interface FAQ {
  question: string;
  answer: string;
}

export interface Stat {
  label: string;
  value: string;
  icon: LucideIcon;
}

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  color: string;
}

export interface CallStep {
  title: string;
  description: string;
  icon: LucideIcon;
}

export interface PricingPlan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  color: string;
  borderGradient?: boolean;
  popular?: boolean;
}

export interface Benefit {
  type: string;
  percentage: string;
  description: string;
}

export interface AboutStat {
  label: string;
  value: string;
}
