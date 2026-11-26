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

## Docker Desktop ile yerel çalıştırma

Docker Desktop çalışırken repo kökünde `docker compose up -d --build` komutunu kullan. İlk kurulumda kökteki Git tarafından yok sayılan `.env` dosyasına `POSTGRES_PASSWORD` ekle. Değeri üretmek için `openssl rand -hex 32` kullanabilirsin. Aynı veritabanı birimini kullandığın sürece bu değeri sakla. Groq ve SMTP ayarları mevcut `backend/.env` dosyasından çalışma anında yüklenir.

Compose ayrı bir PostgreSQL 16 birimi oluşturur. `init` servisi pgvector uzantısını etkinleştirir, Alembic geçişlerini uygular ve portföyü indeksler. ARM64 MiniLM dosyaları yerel model önbelleğinden salt okunur bağlanır. Modeli ilk kez hazırlamak için backend dizininde sanal ortam etkinken aşağıdaki komutu çalıştır:

Arayüzü [localhost:5180](http://localhost:5180) adresinde aç. Nginx aynı adresteki `/api/` isteklerini FastAPI’ye iletir ve sohbet yanıtlarını akış halinde aktarır. Veritabanı bağlantısını `curl -f http://localhost:5180/api/v1/health/database` ile kontrol et. Servis durumlarını `docker compose ps -a`, kurulum çıktısını `docker compose logs init` gösterir. `docker compose down` servisleri kapatır ve veritabanı birimini korur.

### Docker uygulamasını Neon ile kullanma

Kayıtlı Neon bağlantısını kullanmak için backend/.env içinde NEON_DATABASE_URL tanımlı olmalı. Repo kökünden başlat:

```sh
docker compose --env-file .env --env-file backend/.env -f compose.yaml -f compose.neon.yaml up -d
```

Bu modda yeni sohbetler ve portföy indeksi Neon'a yazılır. Önceden yerel PostgreSQL'e kaydedilen sohbetler yerel birimde kalır. Neon'un boşta uyuyabilmesi için backend sağlık kontrolü yalnızca uygulamayı sorgular. Yerel veritabanına dönmek için standart docker compose up -d komutunu kullan.


```sh
cd backend
EMBEDDING_MODEL_DIR="$HOME/.cache/ai-portfolio-assistant/minilm/e8f8c211226b894fcb81acc59f3b34ba3efd5f42" .venv/bin/python -m app.commands.download_model
```
