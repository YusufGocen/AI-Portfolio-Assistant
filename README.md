# AI Portfolio Assistant

Yusuf Göçen'in eğitimi, deneyimi, teknik yetkinlikleri ve projeleri hakkında Türkçe ve İngilizce yanıt vermesi hedeflenen bir portfolyo asistanı. Yanıtlar doğrulanmış portfolyo bilgilerine dayanacak.

## Repo yapısı

| Klasör | Amaç |
| --- | --- |
| `frontend/` | React, TypeScript, Vite ve Tailwind ile sohbet arayüzü |
| `backend/` | Python ve FastAPI ile sohbet API'si ve Groq entegrasyonu |
| `docs/` | Mimari ve geliştirme dokümantasyonu |

Proje ilk olarak bağımsız bir uygulama olarak geliştirilecek. Yayın ve canlı ortam testlerinden sonra sohbet arayüzü mevcut portfolyoya açılır bileşen olarak entegre edilecek.

## Frontend'i yerelde çalıştırma

Node.js 22.12+ (veya 20.19+) gerekir. Repo kökünden çalıştır:

```bash
cd frontend
npm ci
npm run dev
```

Vite'ın terminalde gösterdiği yerel adresi aç. Üretim derlemesini doğrulamak için `npm run build` çalıştır.

## Backend'i yerelde çalıştırma

Python 3.12 ile repo kökünden ilk kurulumu yap:

```bash
cd backend
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

Yerel ayarları değiştirmek için `.env.example` dosyasını `backend/.env` olarak kopyalayabilirsin. `APP_NAME` API başlığını değiştirir, `DOCS_ENABLED=false` Swagger, ReDoc ve OpenAPI uçlarını kapatır. İşletim sistemi ortam değişkenleri dosyadaki değerlerden önceliklidir.

`backend/` klasöründeyken sunucuyu başlat:

```bash
.venv/bin/python -m uvicorn app.main:app --reload
```

Sağlık kontrolü [GET /api/v1/health](http://127.0.0.1:8000/api/v1/health) adresinde `200 OK` ve `{"status":"ok"}` döndürür. Swagger arayüzü [`/docs`](http://127.0.0.1:8000/docs) adresindedir.

### Groq ayarları

Yerel geliştirmede Groq anahtarını `backend/.env` içindeki `GROQ_API_KEY` alanına ekle. Modeli `GROQ_MODEL` ile seçebilirsin. Varsayılan değer `openai/gpt-oss-120b`. Sohbet için geçerli bir Groq anahtarı gerekir. Ortam ayarlarını değiştirdikten sonra backend sunucusunu yeniden başlat.
