# Frontend Mimarisi

| Konum | Sorumluluk |
| --- | --- |
| `src/main.tsx`, `src/App.tsx` | React başlangıcı ve uygulamanın sayfa bileşimi |
| `src/pages/ChatPage.tsx` | Sohbet ekranını birleştirme ve ekranın etkileşim durumunu yönetme |
| `src/features/chat/components/` | Sohbet başlığı, karşılama ekranı, soru listesi ve tekrar kullanılabilir soru kartı |
| `src/features/chat/data/` | Hazır sorular ve bunların veri tipi |
| `src/styles/` | Tailwind girişi ve uygulama genelindeki stiller |
| `tests/` | Kullanıcı davranışını doğrulayan Vitest ve React Testing Library testleri |

## Sohbet özelliğini genişletme

- **2.2 Mesajlaşma.** Giriş formunu `MessageComposer`, konuşmayı `MessageList` ve her satırın sunumunu `MessageBubble` olarak sohbet özelliğine ekle. Mesaj ve form durumu birden fazla bileşeni etkilediğinde akışı aynı özellik içinde bir `useChat` hook'unda topla. Bileşenler veriyi ve olay işleyicilerini props üzerinden alır.
- **2.3 Arayüz durumları.** Yüklenme, hata ve yeniden deneme akışlarını sohbet bileşenleriyle ve etkileşim testleriyle geliştir. Ortak düğme veya uyarı bileşenini aynı stil ve davranış birden fazla yerde kullanılınca paylaş.
- **5.3 API bağlantısı.** Sohbet isteği ve yanıt tipleri `features/chat/api/` içinde yer alır. Birden fazla özellik aynı HTTP davranışını kullandığında ortak istemci `src/api/` altına eklenebilir.
- **8 Streaming ve geçmiş.** SSE olaylarını ağ katmanında ayrıştır. Sohbet durumu olayları mesaja dönüştürür, bileşenler de mesajları gösterir.
- **11 Portfolyo bileşeni.** Sohbet özelliği sayfa düzeninden bağımsız kalır. Bağımsız sayfa ve portfolyo widget'ı aynı sohbet bileşenlerini kullanabilir.

## Kontroller

`frontend/` içinde `npm test` etkileşim testlerini, `npm run build` TypeScript kontrolünü ve üretim derlemesini çalıştırır.
