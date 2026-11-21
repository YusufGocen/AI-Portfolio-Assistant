import {
  BriefcaseBusiness, CodeXml, GraduationCap, Layers3,
  Mail, Sparkles, Target, UserRound, type LucideIcon,
} from 'lucide-react'

export type SuggestedQuestion = {
  topic: string
  question: string
  icon: LucideIcon
}

export const suggestedQuestions = [
  { topic: 'Hakkında', question: 'Yusuf Göçen kimdir?', icon: UserRound },
  { topic: 'Beceriler', question: 'Yusuf hangi teknolojileri kullanıyor?', icon: CodeXml },
  { topic: 'Deneyim', question: 'Yusuf hangi şirketlerde çalıştı veya staj yaptı? Her birindeki rolünü ve katkısını kısaca anlatır mısın?', icon: BriefcaseBusiness },
  { topic: 'Projeler', question: 'Hangi yazılım projelerini geliştirdi?', icon: Layers3 },
  { topic: 'Eğitim', question: 'Eğitim geçmişi hakkında neler söyleyebilirsin?', icon: GraduationCap },
  { topic: 'Kariyer hedefleri', question: 'Yusuf’un kariyer hedefleri neler?', icon: Target },
  { topic: 'Neden Yusuf?', question: 'Yusuf bir geliştirici rolüne neler katabilir?', icon: Sparkles },
  { topic: 'İletişim', question: 'Yusuf ile nasıl iletişime geçebilirim?', icon: Mail },
] as const satisfies readonly SuggestedQuestion[]
