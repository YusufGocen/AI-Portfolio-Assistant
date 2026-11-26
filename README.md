# AI Portfolio Assistant

Yusuf Göçen'in projelerini, deneyimlerini, eğitimini ve teknik yetkinliklerini sohbet yoluyla keşfetmeyi sağlayan yapay zekâ destekli portföy uygulaması.

React ve TypeScript ile geliştirilen arayüz, FastAPI üzerinden Groq'a bağlanır. PostgreSQL ve pgvector üzerinde tutulan portföy bilgileri RAG akışıyla seçilir, yanıtlar SSE üzerinden gerçek zamanlı gösterilir. Sohbet geçmişi, mesajlar ve kullanıcı geri bildirimleri veritabanında saklanır.

## İçindekiler

- [Proje hakkında](#proje-hakkında)
- [Özellikler](#özellikler)
- [Teknoloji yığını](#teknoloji-yığını)
- [Sistem mimarisi](#sistem-mimarisi)
- [Frontend yapısı](#frontend-yapısı)
- [Backend yapısı](#backend-yapısı)
- [Bilgi havuzu ve RAG](#bilgi-havuzu-ve-rag)
- [Veritabanı yapısı](#veritabanı-yapısı)
- [Docker ile kurulum](#docker-ile-kurulum)
- [Neon ile çalıştırma](#neon-ile-çalıştırma)
- [Docker olmadan geliştirme](#docker-olmadan-geliştirme)
- [Ortam değişkenleri](#ortam-değişkenleri)
- [API kullanımı](#api-kullanımı)
- [E-posta gönderimi](#e-posta-gönderimi)
- [Testler ve CI](#testler-ve-ci)
- [Sorun giderme](#sorun-giderme)
- [Dağıtım durumu](#dağıtım-durumu)
- [İletişim](#iletişim)

## Proje hakkında

Uygulama, ziyaretçinin portföy sahibini doğal dilde sorular sorarak tanımasını amaçlar. Kullanıcı bir proje hakkında ayrıntı isteyebilir, iş deneyimlerini öğrenebilir, teknik yetkinlikleri karşılaştırabilir veya iletişim bilgilerine ulaşabilir.

Yanıt üretimi için portföy bilgileri Markdown dosyalarında yönetilir. Bu dosyalar veritabanına indekslenir. Her soruda uygun kayıtlar bulunarak konuşma geçmişiyle birlikte dil modeline iletilir.

Projede sunulan portföy içeriği Yusuf Göçen'e aittir. Başka bir portföye uyarlarken bilgi dosyaları, kişisel metinler, bağlantılar, e-posta alıcısı ve görseller güncellenmelidir.

## Özellikler

- Türkçe, İngilizce ve otomatik dil seçimi.
- Sayfa ilk açıldığında Türkçe dil tercihi.
- Profil, beceriler, deneyimler, projeler, eğitim, kariyer yönü ve iletişim için hazır sorular.
- Hazır sorularda doğrudan gönderim.
- Enter ile gönderme, Shift + Enter ile yeni satır.
- SSE ile yanıtın parçalar hâlinde ekrana gelmesi.
- PostgreSQL'den okunan son mesajlarla takip sorularını yanıtlama.
- Yeni sohbet başlatma.
- MiniLM ve pgvector ile anlamsal bilgi araması.
- Markdown metin, liste, kod ve bağlantı gösterimi.
- Asistan yanıtını kopyalama.
- Yanıta beğeni veya olumsuz geri bildirim verme, değiştirme ve kaldırma.
- Sohbet içinde açılan iletişim formu ve backend üzerinden SMTP gönderimi.
- Yükleme, bağlantı hatası, yeniden deneme ve kullanım sınırı durumları.
- Mobil düzen, animasyonlu arka plan ve azaltılmış hareket tercihine uyum.
- Alembic ile sürümlenen veritabanı değişiklikleri.
- Docker Compose ile frontend, backend ve PostgreSQL kurulumu.
- Neon PostgreSQL bağlantısı için ek Compose yapılandırması.
- GitHub Actions üzerinden backend testleri, frontend testleri ve üretim derlemesi.

## Teknoloji yığını

| Katman | Teknolojiler | Kullanım |
| --- | --- | --- |
| Arayüz | React, TypeScript | Bileşenler, kullanıcı etkileşimleri ve tipli veri akışı |
| Frontend geliştirme | Vite | Geliştirme sunucusu ve üretim derlemesi |
| Stil | Tailwind CSS, CSS | Yerleşim, renkler, duyarlı tasarım ve animasyonlar |
| Görsel öğeler | Lucide React, IBM Plex Mono | İkonlar ve tipografi |
| Yanıt gösterimi | react-markdown, remark-gfm | Markdown ve bağlantılar |
| API | Python 3.12, FastAPI, Uvicorn | HTTP uçları ve ASGI uygulaması |
| Veri doğrulama | Pydantic, pydantic-settings | İstek şemaları ve ortam ayarları |
| Model erişimi | Groq Python SDK | Dil modeline istek gönderimi |
| Dil modeli | openai/gpt-oss-120b | Varsayılan sohbet modeli, GROQ_MODEL ile değiştirilebilir |
| Embedding | Çok dilli MiniLM, ONNX Runtime, tokenizers, NumPy | Portföy ve soru vektörleri |
| Veri saklama | PostgreSQL, Psycopg | Sohbet, mesaj, geri bildirim ve bilgi kayıtları |
| Vektör arama | pgvector | Kosinüs benzerliğiyle kayıt seçimi |
| Şema yönetimi | SQLAlchemy, Alembic | Tablo modelleri ve migration |
| Yönetilen veritabanı | Neon | İsteğe bağlı uzak PostgreSQL |
| Yanıt aktarımı | Server-Sent Events | Canlı metin parçaları ve nihai yanıt |
| E-posta | smtplib, EmailMessage | TLS üzerinden SMTP gönderimi |
| Konteynerler | Docker, Docker Compose, Nginx | Tekrarlanabilir kurulum ve API yönlendirmesi |
| Otomasyon | unittest, Vitest, Testing Library, GitHub Actions | Testler ve derleme |

Kesin paket sürümleri backend/requirements.txt ve frontend/package-lock.json dosyalarında tutulur.

## Sistem mimarisi

```mermaid
flowchart LR
    U[Ziyaretçi] --> UI[React arayüzü]
    UI -->|HTTP / SSE| API[FastAPI]
    API --> H[Sohbet geçmişi]
    H --> DB[(PostgreSQL)]
    API --> R[RAG kaynak seçimi]
    R --> E[MiniLM / ONNX]
    R -->|pgvector araması| DB
    R --> G[Groq model API]
    G -->|Yanıt parçaları| API
    API -->|Soru ve nihai yanıt| DB
    API -->|SSE| UI
    UI -->|İletişim formu| API
    API --> M[SMTP sunucusu]
```

Bir sohbet isteğinin işlenişi:

1. Arayüz kullanıcı mesajını, dil tercihini ve varsa conversation_id değerini API'ye gönderir.
2. Backend istek alanlarını ve kullanım sınırlarını değerlendirir.
3. Devam eden konuşmada son altı mesaj veritabanından okunur.
4. Soru vektöre dönüştürülür ve portföy kayıtlarında benzerlik araması yapılır.
5. Bölüm özeti gerektiren sorularda ilgili bölümün kayıtları bağlama eklenir.
6. Kaynak metin, konuşma geçmişi ve yanıt yönergeleri Groq'a iletilir.
7. Yanıt parçaları SSE üzerinden arayüze aktarılır.
8. Tamamlanan soru ve yanıt aynı veritabanı işlemiyle kaydedilir.
9. Nihai mesaj kimliği arayüze gönderilir; kullanıcı kopyalama ve geri bildirim işlemlerini yapabilir.

## Frontend yapısı

Frontend, sayfa ve özellik odaklı bileşenlere ayrılmıştır.

```text
frontend/
├── public/                      # Sekme simgesi ve statik dosyalar
├── src/
│   ├── pages/
│   │   └── ChatPage.tsx          # Sohbet sayfası
│   ├── features/chat/
│   │   ├── api/                 # Chat, SSE olayları ve geri bildirim istekleri
│   │   ├── components/          # Sohbet ve arayüz bileşenleri
│   │   ├── data/                # Hazır sorular
│   │   ├── hooks/               # Sohbet durumu ve istek yönetimi
│   │   ├── language.ts          # Dil tercihi ve bağlamı
│   │   └── types.ts             # Frontend veri tipleri
│   ├── styles/                  # Genel stil ve animasyonlar
│   ├── App.tsx
│   └── main.tsx
├── tests/
├── Dockerfile
├── nginx.conf
└── vite.config.ts
```

| Parça | Sorumluluk |
| --- | --- |
| ChatHeader | Logo, dil seçici ve yeni sohbet işlemi |
| ChatWelcome / SuggestedQuestions | Karşılama ve hazır sorular |
| MessageComposer | Metin girişi, klavye davranışı ve gönderme |
| MessageList / MessageBubble | Mesajların konuşma içinde gösterilmesi |
| AssistantText | Markdown gösterimi |
| ReplyActions | Kopyalama ve geri bildirim |
| ContactNote | Form doğrulama, gönderim ve yükleme durumu |
| useChat | Mesaj listesi, conversation_id, akış, hata ve yeniden deneme |
| api/events.ts | SSE olaylarının okunması |

Vite geliştirme sunucusu /api isteklerini 8000 portuna iletir. Docker üretim derlemesinde Nginx statik dosyaları sunar ve /api/ yolunu backend servisine yönlendirir.

## Backend yapısı

Backend, API, servis, repository, model ve şema katmanlarıyla düzenlenmiştir.

```text
backend/
├── app/
│   ├── main.py                  # FastAPI, lifespan ve middleware
│   ├── api/v1/                  # Chat, sağlık, geri bildirim ve form uçları
│   ├── core/                    # Ayarlar, prompt ve istek sınırları
│   ├── services/                # Sohbet, Groq, embedding ve retrieval
│   ├── repositories/            # SQL sorguları ve veritabanı işlemleri
│   ├── models/                  # SQLAlchemy tablo tanımları
│   ├── schemas/                 # Pydantic istek/yanıt tipleri
│   ├── db/                      # Bağlantı sağlık kontrolü
│   └── commands/                # Model indirme ve bilgi indeksleme
├── knowledge/                   # Portföy Markdown kaynakları
├── alembic/                     # Sürümlü şema değişiklikleri
├── tests/
├── evals/                       # Canlı yanıt değerlendirme senaryoları
├── requirements.txt
├── Dockerfile
└── vercel.json
```

API katmanı HTTP ve SSE işlemlerini yürütür. Servisler yanıt üretme ve bilgi arama akışını yönetir. Repository katmanı PostgreSQL sorgularını içerir. SQLAlchemy şemayı temsil eder, Psycopg üzerinden gerçek sorgular çalıştırılır.

### Doğrulama ve kullanım sınırları

Mesaj alanı 1–2000 karakterdir. İsteklerde tanımsız alanlar reddedilir. CORS açıkça tanımlanmış origin listesiyle çalışır.

Varsayılan sohbet sınırları IP başına dakikada 30, oturum başına dakikada 10 istektir. Yerel çalışmada sayaçlar uygulama belleğindedir. VERCEL=1 ortamında PostgreSQL sayaçları kullanılarak sınırlar uygulama örnekleri arasında paylaşılır.

Groq çağrılarında zaman aşımı ve sağlayıcı hata yönetimi bulunur. Hatalar arayüzde yeniden deneme akışıyla gösterilir.

## Bilgi havuzu ve RAG

Bilgi kaynakları backend/knowledge altında tutulur:

| Dosya | İçerik |
| --- | --- |
| profile.md | Profil, eğitim ve mesleki yön |
| experience.md | İş ve staj deneyimleri |
| skills.md | Teknik yetkinlikler |
| projects.md | Proje açıklamaları ve depo bağlantıları |
| contact.md | Onaylı iletişim adresleri |

Model ailesi sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2, sabit sürüm e8f8c211226b894fcb81acc59f3b34ba3efd5f42 olarak kullanılır. ONNX modeli 384 boyutlu normalize vektör üretir. Ortalama havuzlama sırasında attention mask uygulanır.

Markdown metinleri başlık ve içerik parçalarına ayrılır. Vektörler içerikle birlikte knowledge_records tablosuna kaydedilir. Arama, aynı model anahtarına sahip kayıtlarda kosinüs benzerliği kullanır. İletişim, eğitim ve deneyim gibi sorular için ek bölüm seçimi uygulanır.

Bilgi dosyalarını değiştirdikten sonra indeksi yenile:

```sh
docker compose exec backend python -m app.commands.knowledge index
```

Anlamsal aramayı terminalden incele:

```sh
docker compose exec backend python -m app.commands.knowledge search "Mobil stajında ne yaptı?"
```

İndeksleme hedef veritabanındaki knowledge_records içeriğini güncel dosyalarla tek işlemde değiştirir. İşlem başarısız olursa önceki indeks korunur. Sohbet tabloları bu komutla temizlenmez.

## Veritabanı yapısı

| Tablo | Amaç | Önemli alanlar |
| --- | --- | --- |
| conversations | Her sohbetin ana kaydı | id, created_at |
| messages | Kullanıcı soruları ve asistan yanıtları | conversation_id, position, role, content, created_at, helpful |
| knowledge_records | RAG kaynak metni ve vektörleri | source, position, heading, content, embedding_model, embedding |
| rate_limit_windows | Paylaşılan istek sayaçları | key, expires_at, count |
| alembic_version | Uygulanan şema sürümü | version_num |

Bir soru ve bir yanıt messages tablosunda iki ayrı satır oluşturur. role alanı user veya assistant değerini taşır. conversation_id aynı konuşmaya ait satırları bağlar. position konuşma içindeki sırayı korur.

helpful alanı true, false veya null olabilir. null henüz oy verilmediğini ya da oyun kaldırıldığını ifade eder.

Sohbet kaydında ziyaretçi adı veya e-posta için ayrı bir kimlik alanı bulunmaz. Kullanıcının mesaj metnine yazdığı bilgiler content içinde saklanır. İletişim formu içeriği SMTP üzerinden gönderilir.

### Migration

| Sürüm | Değişiklik |
| --- | --- |
| 0001 | Sohbet ve mesaj tabloları |
| 0002 | Portföy vektör kayıtları |
| 0003 | Mesaj geri bildirimi |
| 0004 | Paylaşılan istek sayaçları |

Docker init servisi pgvector uzantısını etkinleştirir, alembic upgrade head çalıştırır ve indeksi oluşturur.

## Docker ile kurulum

### Gereksinimler

- Git.
- Docker Desktop veya Docker Engine ve Compose eklentisi.
- Kendi Groq API anahtarın.
- İmaj ve model indirmek, Groq'u kullanmak için internet bağlantısı.

Aşağıdaki komutlar macOS/Linux terminali içindir. Windows üzerinde WSL terminali kullanılabilir. İlk kurulumdan sonra VS Code açık olmadan Docker Desktop'tan uygulama başlatılabilir.

### 1. Repoyu klonla

```sh
git clone https://github.com/YusufGocen/AI-Portfolio-Assistant.git
cd AI-Portfolio-Assistant
```

Docker motorunu aç:

```sh
docker info
docker compose version
```

### 2. Ortam dosyalarını oluştur

Yeni klonda:

```sh
cp .env.example .env
cp backend/.env.example backend/.env
openssl rand -hex 32
```

Üretilen değeri kökteki .env dosyasının POSTGRES_PASSWORD alanına yaz. Var olan kurulumda örnek dosyaları kendi ayarlarının üzerine kopyalamadan önce içerikleri karşılaştır.

backend/.env içinde GROQ_API_KEY alanını doldur. Docker yerel modunda DATABASE_URL Compose tarafından verilir.

```dotenv
# Kök .env
POSTGRES_PASSWORD=urettigin_rastgele_parola
```

```dotenv
# backend/.env
GROQ_API_KEY=kendi_groq_anahtarin
GROQ_MODEL=openai/gpt-oss-120b
```

### 3. Backend imajını ve modeli hazırla

```sh
docker compose build backend
mkdir -p "$HOME/.cache/ai-portfolio-assistant/minilm"

docker run --rm --user 0 \
  --mount type=bind,source="$HOME/.cache/ai-portfolio-assistant/minilm",target=/model \
  -e EMBEDDING_MODEL_DIR=/model/e8f8c211226b894fcb81acc59f3b34ba3efd5f42 \
  ai-portfolio-backend:local python -m app.commands.download_model
```

İndirme yaklaşık 122 MiB model ve tokenizer dosyası oluşturur. Bu dosyalar Git deposuna eklenmez. Çalışma sırasında önbellek backend'e salt okunur bağlanır.

### 4. Servisleri başlat

```sh
docker compose up -d --build
```

Uygulamayı http://localhost:5180 adresinde aç.

| Servis | Görev |
| --- | --- |
| db | PostgreSQL 16 ve pgvector |
| init | Uzantı, migration ve indeksleme |
| backend | FastAPI ve Groq/RAG akışı |
| frontend | React üretim dosyaları ve Nginx proxy |

init görevini bitirince Exited (0) durumuna geçer. Backend sağlıklı olduğunda frontend başlar.

```sh
docker compose ps -a
curl -f http://localhost:5180/api/v1/health/database
```

Beklenen sağlık yanıtı:

```json
{"status":"ok"}
```

### Günlük Docker komutları

| İşlem | Komut |
| --- | --- |
| Başlat | docker compose up -d |
| Koddan sonra yeniden derle | docker compose up -d --build |
| Durumu göster | docker compose ps -a |
| Son logları göster | docker compose logs --tail=100 init backend frontend |
| Backend logunu izle | docker compose logs -f backend |
| Servisleri kapat | docker compose down |

Docker Desktop → Containers üzerinden proje grubu Start/Stop düğmeleriyle de yönetilebilir. PostgreSQL verileri pgdata biriminde saklanır. down komutu bu birimi korur. down -v komutu birimi ve yerel veritabanını siler.

Docker üretim derlemesinde kaynak değişikliği için yeniden build gerekir. Hızlı geliştirme için aşağıdaki Vite/Uvicorn akışı kullanılabilir.

## Neon ile çalıştırma

Neon modunda Docker'daki backend kendi Neon veritabanına bağlanır. Frontend yine 5180 portundan çalışır.

1. Neon'da PostgreSQL projesi ve veritabanı oluştur.
2. Doğrudan bağlantı adresini backend/.env içine NEON_DATABASE_URL olarak kaydet.
3. Veritabanı kullanıcısının uzantı ve migration oluşturma yetkilerini sağla.
4. Aşağıdaki komutu repo kökünden çalıştır.

```sh
docker compose --env-file .env --env-file backend/.env \
  -f compose.yaml -f compose.neon.yaml up -d --build
```

Bu akış Neon'da migration uygular, portföy kayıtlarını indeksler ve yeni sohbetleri Neon'a kaydeder. İndeksin mevcut içeriği repodaki bilgi dosyalarıyla yenilenir. Önceki yerel sohbetler kendi PostgreSQL biriminde kalır.

Neon modunda yeniden başlatma ve build için aynı Compose dosyalarını kullan. Örneğin:

```sh
docker compose --env-file .env --env-file backend/.env \
  -f compose.yaml -f compose.neon.yaml logs --tail=100 backend
```

Standart docker compose up -d komutu yerel PostgreSQL moduna döndürür. Mevcut Neon yapılandırması yerel db servisini de başlatır, backend verileri Neon üzerinden işler.

Neon modunda periyodik backend sağlık kontrolü /health yolunu kullanır. Veritabanı kontrolü gerektiğinde /health/database elle çağrılabilir.

## Docker olmadan geliştirme

Python 3.12, Node.js 22.12+ ve pgvector destekli PostgreSQL gerekir. backend/.env dosyasını örneğinden oluştur, GROQ_API_KEY ve DATABASE_URL alanlarını doldur.

### Backend

Repo kökünden:

```sh
cd backend
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

Hedef veritabanında yetkili kullanıcıyla çalıştır:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Backend dizininde:

```sh
EMBEDDING_MODEL_DIR="$HOME/.cache/ai-portfolio-assistant/minilm/e8f8c211226b894fcb81acc59f3b34ba3efd5f42" \
  .venv/bin/python -m app.commands.download_model

.venv/bin/alembic upgrade head
.venv/bin/python -m app.commands.knowledge index
.venv/bin/python -m uvicorn app.main:app --reload
```

API http://127.0.0.1:8000 adresinde çalışır.

### Frontend

İkinci terminalde repo kökünden:

```sh
cd frontend
npm ci
npm run dev
```

Vite'ın gösterdiği adresi aç. Varsayılan frontend adresi http://localhost:5173 olur. Backend 8000 portunda açık olmalıdır.

### Üretim derlemesi

```sh
cd frontend
npm run build
```

Çıktı frontend/dist klasörüne yazılır. API proxy ayarları Vite geliştirme sunucusunda ve Docker Nginx yapılandırmasında tanımlıdır. Frontend başka yerde yayımlandığında /api yönlendirmesi o ortama göre hazırlanmalıdır.

## Ortam değişkenleri

| Değişken | Konum / varsayılan | Açıklama |
| --- | --- | --- |
| POSTGRES_PASSWORD | Kök .env | Docker PostgreSQL parolası |
| GROQ_API_KEY | backend/.env | Groq kimlik bilgisi |
| GROQ_MODEL | openai/gpt-oss-120b | Sohbet modeli |
| DATABASE_URL | backend/.env veya çalışma ortamı | FastAPI'nin etkin PostgreSQL adresi |
| NEON_DATABASE_URL | backend/.env | Neon Compose modunda DATABASE_URL için kaynak |
| APP_NAME | AI Portfolio Assistant | API başlığı |
| DOCS_ENABLED | true | OpenAPI ve dokümantasyon uçları |
| CORS_ORIGINS | localhost/127.0.0.1, port 5173 | JSON biçiminde izin verilen origin listesi |
| CHAT_IP_PER_MINUTE | 30 | IP başına sohbet sınırı |
| CHAT_SESSION_PER_MINUTE | 10 | Oturum başına sohbet sınırı |
| SMTP_HOST | smtp.gmail.com | SMTP sunucusu |
| SMTP_PORT | 465 | TLS bağlantı portu |
| SMTP_USER | Boş | Gönderici hesabı |
| SMTP_PASSWORD | Boş | Gönderici hesabının uygulama şifresi |
| EMBEDDING_MODEL_DIR | Yerel model önbelleği | ONNX ve tokenizer klasörünü değiştirme |
| VERCEL | Platform tarafından sağlanır | 1 olduğunda model yolu ve paylaşılan sayaç seçimi |

Çalışma ortamındaki değerler .env içindeki ayarlardan önceliklidir. Ayarları değiştirdikten sonra backend yeniden başlatılmalıdır. Docker environment değerleri değiştiğinde uygun Compose up komutuyla konteyner yeniden oluşturulmalıdır.

Gerçek .env dosyaları, API anahtarları ve veritabanı parolaları Git dışında tutulur. .env.example dosyaları boş kurulum şablonlarıdır.

## API kullanımı

Tüm uygulama uçları /api/v1 altında bulunur.

| Yöntem | Yol | İşlev |
| --- | --- | --- |
| GET | /health | API sağlık kontrolü |
| GET | /health/database | PostgreSQL bağlantı kontrolü |
| POST | /chat | Tam yanıtı JSON olarak alma |
| POST | /chat/stream | SSE üzerinden yanıt akışı |
| PUT | /messages/{message_id}/feedback | Mesaj oyunu kaydetme veya kaldırma |
| POST | /notes | İletişim formunu e-posta gönderme |

### Sohbet isteği

```sh
curl -X POST http://localhost:5180/api/v1/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"Yusuf hangi teknolojileri kullanıyor?","language":"tr"}'
```

Yanıt yapısı:

```json
{
  "conversation_id": "UUID",
  "message": {
    "id": "UUID",
    "role": "assistant",
    "content": "Asistanın yanıtı",
    "created_at": "ISO-8601 zaman damgası"
  }
}
```

Takip mesajında dönen conversation_id değerini yeniden gönder. Yeni sohbet için bu alanı çıkar. language alanı tr, en veya otomatik seçim için null olabilir.

### Akışlı yanıt

```sh
curl -N http://localhost:5180/api/v1/chat/stream \
  -H 'Content-Type: application/json' \
  -d '{"message":"Yusuf’un backend deneyimini anlat.","language":"tr"}'
```

Akış delta olaylarıyla metin parçalarını gönderir. done olayı nihai mesajı ve konuşma kimliğini taşır. Sağlayıcı veya veritabanı hataları için error olayı üretilebilir.

### Geri bildirim

```json
{
  "conversation_id": "UUID",
  "helpful": true
}
```

helpful için false olumsuz oy, null oy kaldırma anlamına gelir.

### Durum kodları

| Kod | Anlam |
| --- | --- |
| 200 | Başarılı sohbet veya sağlık kontrolü |
| 204 | Başarılı form gönderimi veya geri bildirim |
| 404 | Geri bildirim için mesaj bulunamadı |
| 422 | Geçersiz istek |
| 429 | Yerel ya da sağlayıcı kullanım sınırı |
| 502 | Model veya e-posta sağlayıcısı hatası |
| 503 | Gerekli servis ayarı veya veritabanı kullanılamıyor |
| 504 | Model yanıtı zaman aşımı |

DOCS_ENABLED=true olduğunda doğrudan backend adresindeki /docs sayfasından Swagger kullanılabilir. Docker Nginx yalnızca /api/ yolunu backend'e yönlendirir.

## E-posta gönderimi

Ziyaretçi mesaj bırakmak istediğini yazdığında form asistan balonunun içinde açılır. Form ad, e-posta ve mesaj alanlarını toplar. Backend alanları doğrular ve SMTP_SSL ile gönderir.

- SMTP_USER ve SMTP_PASSWORD gönderici hesabına aittir.
- Alıcı backend/app/api/v1/notes.py içindeki RECIPIENT sabitidir.
- Formdaki ziyaretçi adresi Reply-To olarak eklenir.
- Mesajın e-posta servisi tarafından kabul edilmesi başarılı gönderim sayılır.
- Gönderim IP ve ortak posta kutusu sınırlarına tabidir.

Gmail kullanıyorsan hesabına ait uygulama şifresini SMTP_PASSWORD alanına yaz. Projeyi kendi portföyüne uyarlarken RECIPIENT değerini de değiştir.

## Testler ve CI

### Backend testleri

Backend dizininde:

```sh
.venv/bin/python -m unittest discover -s tests -v
```

### Frontend testleri

Frontend dizininde:

```sh
npm test
npm run build
```

Vitest ve Testing Library sohbet etkileşimleri ve akış ayrıştırma gibi davranışları test eder. Backend unittest testleri şema, servis, hata ve kaynak seçimi davranışlarını kapsar.

### Canlı yanıt değerlendirmeleri

backend/evals/chat_quality.py Türkçe ve İngilizce çok turlu senaryolar içerir. Bu komut çalışan 5173 arayüz proxy'sine, ayarlanmış veritabanına ve gerçek Groq erişimine ihtiyaç duyar. Test konuşmalarını silmek için DATABASE_URL hedefi uygulamanın kullandığı veritabanıyla aynı olmalıdır.

```sh
cd backend
.venv/bin/python evals/chat_quality.py
```

Bu değerlendirmeler gerçek API kotası kullanır. Otomatik kalıp sonuçları yanıtların anlam ve kaynak doğruluğuyla birlikte incelenmelidir.

### GitHub Actions

.github/workflows/ci.yml her push ve pull request olayında iki işi çalıştırır:

1. Python 3.12 ile bağımlılık kurulumu ve backend testleri.
2. Node.js 22 ile npm ci, frontend testleri ve üretim derlemesi.

CI birim testleri için gerçek Groq veya SMTP anahtarları gerekmez.

## Sorun giderme

| Belirti | Yapılacak işlem |
| --- | --- |
| docker komutu bulunamıyor | Docker CLI kurulumunu ve terminal PATH ayarını kontrol et |
| Docker motoruna bağlanılamıyor | Docker Desktop'ı aç ve motor hazır olana kadar bekle |
| Model klasörü bulunamadı | Model indirme adımını tamamla, önbellek yolunu kontrol et |
| init hata ile kapanıyor | docker compose logs init çıktısını incele |
| Port 5180 kullanımda | Diğer uygulamayı kapat veya Compose port eşlemesini değiştir |
| Groq yanıt vermiyor | API anahtarını, model erişimini ve sağlayıcı kotasını kontrol et |
| Yeni bilgi yanıta yansımıyor | knowledge index komutunu çalıştır ve uygulamayı yeniden başlat |
| Neon sohbet tabloları boş | Neon Compose modunu kullandığını doğrula ve yeni sohbet başlat |
| Form gönderimi kullanılamıyor | SMTP_USER ve SMTP_PASSWORD ayarlarını kontrol et |
| Parola değişti ama PostgreSQL açılmıyor | Mevcut veri biriminin önceki parolayla oluşturulduğunu dikkate al |

Docker kurulumunda backend ve veritabanı portları dışarı açılmaz. Uygulamaya Nginx üzerinden 5180 portundan erişilir.

## Dağıtım durumu

Yerel Docker kurulumu, Neon indeksleme ve sohbet kaydı çalışır durumdadır. Backend için Vercel yapılandırması ve model indirme komutu hazırlanmıştır. Linux AMD64 hedefinde embedding üretimi doğrulanmıştır.

Canlı Vercel dağıtımı, gerçek dağıtım paketinin boyutu ve portföye açılır sohbet entegrasyonu henüz tamamlanmamıştır. Depodaki Vercel ayarlarının bulunması uygulamanın yayında olduğu anlamına gelmez.

## İletişim

- GitHub — https://github.com/YusufGocen
- LinkedIn — https://www.linkedin.com/in/yusufgocen/
- Portföy — https://yusufgocen-portfolio.vercel.app/
- E-posta — yusufgocenn0@gmail.com
