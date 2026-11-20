export type SuggestedQuestion = {
  topic: string
  question: string
}

export const suggestedQuestions = [
  {
    topic: 'Projeler',
    question: 'Hangi yazılım projelerini geliştirdi?',
  },
  {
    topic: 'Deneyim',
    question: 'Yazılım geliştirme deneyimi neler içeriyor?',
  },
  {
    topic: 'Teknik beceriler',
    question: 'Java ve Spring Boot’u nerelerde kullandı?',
  },
  {
    topic: 'Eğitim',
    question: 'Eğitim geçmişi hakkında neler söyleyebilirsin?',
  },
] as const satisfies readonly SuggestedQuestion[]
