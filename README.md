# AI Portfolio Assistant

Yusuf Göçen'in eğitimi, deneyimi, projeleri ve teknik yetkinlikleri hakkında Türkçe ve İngilizce sohbet sunan portföy asistanı.

React, TypeScript ve Vite arayüzü; FastAPI, Groq, PostgreSQL ve pgvector ile çalışır. MiniLM portföy metinlerini ve soruları vektörlere dönüştürür. Sorular, yanıtlar ve mesaj geri bildirimleri veritabanında saklanır.

## Repo yapısı

| Klasör | İçerik |
| --- | --- |
| frontend/ | Sohbet arayüzü ve bileşenleri |
| backend/ | API, modeller, servisler, migration ve bilgi dosyaları |
| docs/ | Mimari dokümantasyonu |

## Docker ile ilk kurulum

Docker Desktop veya Docker Engine ile Compose eklentisi gerekir. Terminal komutları macOS/Linux içindir. Windows'ta WSL terminali kullanılabilir. Groq ve model indirme işlemleri için internet bağlantısı gerekir.

### 1. Repoyu indir

```sh
git clone https://github.com/YusufGocen/AI-Portfolio-Assistant.git
cd AI-Portfolio-Assistant
```

Docker Desktop'ı aç ve motorun çalışmasını bekle.

### 2. Ortam dosyalarını oluştur

Yeni klonda aşağıdaki dosyaları kopyala. Mevcut kurulumda kendi ayar dosyalarını koru.

```sh
cp .env.example .env
cp backend/.env.example backend/.env
openssl rand -hex 32
```

Son komutun ürettiği değeri kökteki .env dosyasının POSTGRES_PASSWORD alanına yaz. Veritabanı birimi oluşturulduktan sonra bu parolayı sakla.

backend/.env içindeki GROQ_API_KEY alanına kendi Groq anahtarını gir. Model varsayılan olarak openai/gpt-oss-120b. Standart Docker kurulumu DATABASE_URL değerini kendisi belirler.

Örnek dosyalar boş ayar şablonlarıdır. Gerçek .env dosyaları Git tarafından yok sayılır.

### 3. Backend imajını ve modeli hazırla

```sh
docker compose build backend
mkdir -p "$HOME/.cache/ai-portfolio-assistant/minilm"
docker run --rm --user 0 \
  --mount type=bind,source="$HOME/.cache/ai-portfolio-assistant/minilm",target=/model \
  -e EMBEDDING_MODEL_DIR=/model/e8f8c211226b894fcb81acc59f3b34ba3efd5f42 \
  ai-portfolio-backend:local python -m app.commands.download_model
```

İlk indirme yaklaşık 122 MiB dosya oluşturur. Model sürümü sabittir. Linux AMD64 ve ARM64 üzerinde aynı model çıktısı kullanılabilir; AMD64 çalıştırma ve 384 boyutlu vektör üretimi doğrulandı.

### 4. Uygulamayı başlat

```sh
docker compose up -d --build
```

Arayüzü http://localhost:5180 adresinden aç.

Başlangıçta db PostgreSQL'i açar. init pgvector uzantısını, tabloları ve portföy indeksini hazırlar. Başarılı init görevi Exited (0) durumunda kalır. Backend hazır olduğunda frontend başlar. İlk kurulumda bu işlemler zaman alabilir.

```sh
docker compose ps -a
curl -f http://localhost:5180/api/v1/health/database
```

Sağlık yanıtı {"status":"ok"} olmalı. Bir sohbet sorusuna yanıt gelmesi için geçerli Groq anahtarı gerekir.

## Günlük kullanım

Oluşturulmuş projeyi Docker Desktop → Containers ekranındaki proje grubunun Start düğmesiyle başlatabilirsin. VS Code yalnızca kod düzenlemek için gerekir.

Kod değişikliğinden sonra tekrar derle:

```sh
docker compose up -d --build
```

Durumu ve çıktıları incele:

```sh
docker compose ps -a
docker compose logs --tail=100 init backend frontend
```

Servisleri kapat:

```sh
docker compose down
```

PostgreSQL verileri pgdata biriminde kalır. Docker Desktop'tan Stop kullanmak da verileri korur. Docker birimini silmek yerel veritabanını siler.

## İsteğe bağlı Neon bağlantısı

Kendi Neon PostgreSQL veritabanını oluştur ve backend/.env içinde NEON_DATABASE_URL alanına şifreli bağlantı adresini ekle. Bu adres parola içerir.

```sh
docker compose --env-file .env --env-file backend/.env -f compose.yaml -f compose.neon.yaml up -d --build
```

Bu komut Neon üzerinde migration uygular ve portföy indeksini yeniler. Hedef veritabanındaki knowledge_records içeriği repodaki bilgi dosyalarıyla değiştirilir. Yeni sohbetler Neon'a yazılır. Eski yerel sohbetler kendi Docker biriminde kalır. Neon ve Groq için internet bağlantısı gerekir.

Neon modunda kodu yeniden derlerken aynı komutu kullan. Yerel PostgreSQL'e dönmek için standart docker compose up -d komutunu çalıştır.

## İsteğe bağlı iletişim formu

backend/.env içindeki SMTP_USER ve SMTP_PASSWORD alanlarını doldur. Gmail için uygulama şifresi kullanılır. Ayar değişikliğinden sonra uygulamayı yeniden oluşturma komutunu çalıştır.

Şu an alıcı adres backend/app/api/v1/notes.py içindeki RECIPIENT sabitinde tanımlıdır. Projeyi kendi adına kullanacaksan bu adresi kendine göre değiştir. Ziyaretçinin adresi Reply-To alanına eklenir. SMTP ayarları boşsa form gönderimi kullanılamıyor yanıtı verir.

## Docker olmadan geliştirme

Python 3.12, Node.js 22.12+ ve pgvector destekli PostgreSQL gerekir.

Backend ortamını hazırla:

```sh
cd backend
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

backend/.env dosyasına PostgreSQL bağlantısını DATABASE_URL olarak yaz. Hedef veritabanında CREATE EXTENSION IF NOT EXISTS vector komutunu veritabanı yöneticisiyle çalıştır. Backend dizininde:

```sh
EMBEDDING_MODEL_DIR="$HOME/.cache/ai-portfolio-assistant/minilm/e8f8c211226b894fcb81acc59f3b34ba3efd5f42" .venv/bin/python -m app.commands.download_model
.venv/bin/alembic upgrade head
.venv/bin/python -m app.commands.knowledge index
.venv/bin/python -m uvicorn app.main:app --reload
```

İkinci terminalde repo kökünden frontend'i aç:

```sh
cd frontend
npm ci
npm run dev
```

Vite arayüzü 5173 portunda açar ve /api isteklerini 8000 portuna yönlendirir. API dokümantasyonu DOCS_ENABLED=true olduğunda http://127.0.0.1:8000/docs adresindedir.

## Geliştirme kontrolleri

Backend dizininde:

```sh
.venv/bin/python -m unittest discover -s tests -v
```

Frontend dizininde:

```sh
npm test
npm run build
```

GitHub Actions bu kontrolleri her push ve pull request için çalıştırır.

## Yayın hazırlığı

backend/vercel.json FastAPI için Frankfurt bölgesi ve model indirme ayarlarını içerir. Vercel backend proje kökü backend olarak seçilir. Gerçek Vercel paket boyutu, önizleme dağıtımı ve canlı ortam bağlantıları henüz doğrulanmadı.
