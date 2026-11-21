import {
  BriefcaseBusiness, CodeXml, GraduationCap, Layers3,
  Mail, Sparkles, Target, UserRound, type LucideIcon,
} from 'lucide-react'

export type SuggestedQuestion = {
  topic: string
  question: string
  icon: LucideIcon
}

const tr = [
  { topic: 'Hakkında', question: 'Yusuf Göçen kimdir?', icon: UserRound },
  { topic: 'Beceriler', question: 'Yusuf hangi teknolojileri kullanıyor?', icon: CodeXml },
  { topic: 'Deneyim', question: 'Yusuf hangi şirketlerde çalıştı veya staj yaptı? Her birindeki rolünü ve katkısını kısaca anlatır mısın?', icon: BriefcaseBusiness },
  { topic: 'Projeler', question: 'Hangi yazılım projelerini geliştirdi?', icon: Layers3 },
  { topic: 'Eğitim', question: 'Eğitim geçmişi hakkında neler söyleyebilirsin?', icon: GraduationCap },
  { topic: 'Kariyer hedefleri', question: 'Yusuf’un kariyer hedefleri neler?', icon: Target },
  { topic: 'Neden Yusuf?', question: 'Yusuf bir geliştirici rolüne neler katabilir?', icon: Sparkles },
  { topic: 'İletişim', question: 'Yusuf ile nasıl iletişime geçebilirim?', icon: Mail },
] as const satisfies readonly SuggestedQuestion[]

const en = [
  { topic: 'About', question: 'Tell me about Yusuf.', icon: UserRound },
  { topic: 'Skills', question: 'What technologies does Yusuf use?', icon: CodeXml },
  { topic: 'Experience', question: 'Where has Yusuf worked or interned? Summarize his role and contribution at each company.', icon: BriefcaseBusiness },
  { topic: 'Projects', question: 'What software projects has he built?', icon: Layers3 },
  { topic: 'Education', question: 'What is his educational background?', icon: GraduationCap },
  { topic: 'Career goals', question: 'What are Yusuf’s career goals?', icon: Target },
  { topic: 'Why Yusuf?', question: 'What could Yusuf contribute as a developer?', icon: Sparkles },
  { topic: 'Contact', question: 'How can I contact Yusuf?', icon: Mail },
] as const satisfies readonly SuggestedQuestion[]

export const suggestedQuestions = { tr, en }
