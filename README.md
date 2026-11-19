# AI Portfolio Assistant

Yusuf Göçen'in eğitimi, deneyimi, teknik yetkinlikleri ve projeleri hakkında Türkçe ve İngilizce yanıt vermesi hedeflenen bir portfolyo asistanı. Yanıtlar doğrulanmış portfolyo bilgilerine dayanacak.

## Repo yapısı

| Klasör | Amaç |
| --- | --- |
| `frontend/` | React, TypeScript, Vite ve Tailwind ile sohbet arayüzü |
| `backend/` | Python ve FastAPI ile sohbet API'si ve Groq entegrasyonu |
| `docs/` | Mimari ve geliştirme dokümantasyonu |

Proje ilk olarak bağımsız bir uygulama olarak geliştirilecek. Yayın ve canlı ortam testlerinden sonra sohbet arayüzü mevcut portfolyoya açılır bileşen olarak entegre edilecek.

## Geliştirme durumu

Repo iskeleti ve frontend başlangıç ekranı hazır. Sıradaki adım FastAPI kurulumu.

## İlerleme

[Proje ilerlemesi](docs/ilerleme.md) sayfasından frontend, backend ve veri/RAG kayıtlarına ulaşabilirsin.

## Frontend'i yerelde çalıştırma

Node.js 22.12+ (veya 20.19+) gerekir. Repo kökünden çalıştır:

```bash
cd frontend
npm ci
npm run dev
```

Vite'ın terminalde gösterdiği yerel adresi aç. Üretim derlemesini doğrulamak için `npm run build` çalıştır.
