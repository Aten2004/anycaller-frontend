import { Phone, MapPin, Clock, CheckCircle, Users, BarChart3, Shield } from 'lucide-react';
import type { FAQ, Stat, Feature, CallStep, PricingPlan, Benefit, AboutStat } from '@/types/landing';

export const faqData: FAQ[] = [
  {
    question: 'AnyCaller คืออะไร?',
    answer: 'AnyCaller คือระบบ Call Center ที่ขับเคลื่อนด้วย AI ช่วยจัดการสายโทร ตอบคำถามอัตโนมัติ และกระจายสายไปยังเจ้าหน้าที่ที่เหมาะสม ลดเวลาตอบสายและเพิ่มประสิทธิภาพการทำงาน'
  },
  {
    question: 'ใช้งานได้ทันทีหรือต้อง setup นาน?',
    answer: 'Setup ได้ภายใน 24 ชั่วโมง! ทีมงานจะช่วยติดตั้งและปรับแต่งให้เหมาะกับธุรกิจของคุณ ไม่ต้องมีความรู้ technical'
  },
  {
    question: 'รองรับภาษาไทยได้ดีแค่ไหน?',
    answer: 'ระบบ AI ของเรารองรับภาษาไทยแบบเจ้าของภาษา เข้าใจสำเนียง คำพูด และบริบทภาษาไทยได้ดีเยี่ยม พร้อมทั้งรองรับหลายภาษา'
  },
  {
    question: 'สามารถเชื่อมต่อระบบเดิมได้ไหม?',
    answer: 'ได้ครับ! AnyCaller รองรับการเชื่อมต่อกับ CRM, ERP, และระบบต่างๆ ผ่าน API มีทีม integration ช่วยเหลือตลอด'
  },
  {
    question: 'ข้อมูลปลอดภัยแค่ไหน?',
    answer: 'เราใช้ระบบความปลอดภัยระดับธนาคาร มี encryption, backup อัตโนมัติ และได้มาตรฐาน ISO 27001 ข้อมูลลูกค้าได้รับการคุ้มครองสูงสุด'
  },
  {
    question: 'มีการทดลองใช้ฟรีไหม?',
    answer: 'มีครับ! ทดลองใช้ฟรี 14 วัน ไม่ต้องผูกสัญญา ไม่ต้องใส่บัตรเครดิต พร้อมทีมงานช่วยเหลือตลอด'
  }
];

export const statsData: Stat[] = [
  { label: 'ลดเวลาตอบสาย', value: '80%', icon: Clock },
  { label: 'ความแม่นยำ AI', value: '95%', icon: CheckCircle },
  { label: 'ลูกค้าพึงพอใจ', value: '4.8/5', icon: Users },
];

export const featuresData: Feature[] = [
  {
    icon: Phone,
    title: 'AI Call Management',
    description: 'ระบบ AI ตอบสายอัตโนมัติ รองรับภาษาไทย ลดภาระงานทีม',
    color: 'bg-gradient-to-br from-blue-500 to-blue-600'
  },
  {
    icon: MapPin,
    title: 'Smart Call Routing',
    description: 'ระบบกระจายสายโทรอัจฉริยะ เชื่อมต่อมือถือได้ทุกที่',
    color: 'bg-gradient-to-br from-purple-500 to-purple-600'
  },
  {
    icon: BarChart3,
    title: 'Real-time Analytics',
    description: 'Dashboard วิเคราะห์สายโทร สถิติการใช้งาน และประสิทธิภาพ',
    color: 'bg-gradient-to-br from-pink-500 to-pink-600'
  },
  {
    icon: Shield,
    title: 'Cloud Integration',
    description: 'เชื่อมต่อ ERP, CRM ได้ทุกระบบ พร้อม API ครบครัน',
    color: 'bg-gradient-to-br from-orange-500 to-orange-600'
  }
];

export const callStepsData: CallStep[] = [
  {
    title: 'ระบบรับสาย',
    description: 'AI รับสายและวิเคราะห์เสียงแบบ Real-time',
    icon: Phone
  },
  {
    title: 'ประมวลผล AI',
    description: 'ระบบ NLP วิเคราะห์และเข้าใจคำถาม',
    icon: Users
  },
  {
    title: 'ตอบกลับอัตโนมัติ',
    description: 'ส่งคำตอบที่ถูกต้องหรือโอนไปเจ้าหน้าที่',
    icon: CheckCircle
  }
];

export const pricingData: PricingPlan[] = [
  {
    name: 'Starter',
    price: '฿2,990',
    period: '/เดือน',
    description: 'เหมาะสำหรับธุรกิจขนาดเล็ก',
    features: [
      'สายโทรพร้อมกัน 5 สาย',
      'AI Response พื้นฐาน',
      'Call Recording',
      'Basic Analytics',
      'Email Support'
    ],
    color: 'border-gray-200'
  },
  {
    name: 'Professional',
    price: '฿5,990',
    period: '/เดือน',
    description: 'เหมาะสำหรับธุรกิจขนาดกลาง',
    features: [
      'สายโทรพร้อมกัน 20 สาย',
      'Advanced AI Features',
      'Custom Voice Responses',
      'Real-time Dashboard',
      'API Integration',
      'Priority Support'
    ],
    color: 'border-transparent bg-gradient-to-br from-blue-50 to-purple-50',
    borderGradient: true,
    popular: true
  },
  {
    name: 'Enterprise',
    price: 'ติดต่อเรา',
    period: '',
    description: 'เหมาะสำหรับองค์กรขนาดใหญ่',
    features: [
      'สายโทรไม่จำกัด',
      'Custom AI Training',
      'Multi-language Support',
      'Advanced Analytics',
      'White-label Solution',
      'Dedicated Support'
    ],
    color: 'border-purple-500'
  }
];

export const benefitsData: Benefit[] = [
  {
    type: 'ลดต้นทุนบุคลากร',
    percentage: '60%',
    description: 'ลดจำนวนคนรับสาย ให้ AI ช่วยตอบคำถามพื้นฐาน'
  },
  {
    type: 'เพิ่มความเร็ว',
    percentage: '3x',
    description: 'ตอบสายได้เร็วขึ้น ไม่พลาดสายโทรสำคัญ'
  },
  {
    type: 'ความแม่นยำ',
    percentage: '95%+',
    description: 'ข้อมูลถูกต้อง ลดข้อผิดพลาดในการสื่อสาร'
  }
];

export const aboutStatsData: AboutStat[] = [
  { label: 'ลูกค้าองค์กร', value: '500+' },
  { label: 'สายโทร/ปี', value: '10M+' },
  { label: 'อัตราความสำเร็จ', value: '95%' },
  { label: 'ประหยัดต้นทุน', value: '60%' }
];
