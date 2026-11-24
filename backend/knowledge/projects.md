# Kişisel projeler

### Otomotiv Bayi Yönetim Sistemi
Java ve Spring Boot backend'ini controller, service ve repository katmanlarıyla tasarlayıp geliştirdi. React ve TypeScript arayüzünü hazırladı. Araç, bayi, müşteri, satış, hesap ve adres kayıtları için CRUD uçları geliştirdi. Spring Data JPA, Hibernate ve PostgreSQL ile ilişkileri modelledi. Spring Security ile JWT erişim ve yenileme tokenları kullandı. Çok para birimli fiyatlama için TCMB kur servisini entegre etti ve API'leri Swagger/OpenAPI ile belgeledi.
[Backend](https://github.com/YusufGocen/otomotiv-bayi-yonetim-sistemi-backend) · [Frontend](https://github.com/YusufGocen/otomotiv-bayi-yonetim-frontend)

### PawsFocus
React Native ve TypeScript ile iOS ve Android için Pomodoro uygulaması geliştirdi. Odaklanma ve mola süreleri özelleştirilebilir. Oturumlarda animasyon ve video desteği bulunur. Kullanıcı tercihleri cihazda oturumlar arasında korunur.
[GitHub](https://github.com/YusufGocen/PawsFocus-PomodoroApp)

### Task Management
React Native ile Kanban tarzı görev ve pano yönetimi geliştirdi. Panolar ve görevler oluşturulabilir, görüntülenebilir, güncellenebilir ve silinebilir. Sürükle-bırak etkileşimi ve AsyncStorage ile yerel kayıt bulunur.
[GitHub](https://github.com/YusufGocen/TaskManagement)

### BIST 30 fiyat tahmini
BIST 30 hisselerinin ertesi gün kapanış fiyatını tahmin etmek üzere doğrusal regresyon, Bayesçi doğrusal regresyon, karar ağacı, gradient boosting ve sinir ağı modellerini karşılaştırdı. 2018'den başlayan geçmiş verileri Yahoo Finance üzerinden yfinance ile aldı; Pandas ve NumPy ile hazırladı. Streamlit ve Matplotlib ile tahminleri, gerçekleşen fiyatları ve değerlendirme ölçütlerini gösterdi.

README'deki 12 Ocak 2026 tarihli örnek çalıştırmada en başarılı model Bayesçi Doğrusal Regresyon olarak gösteriliyor. Bu örneğin son 5 günlük ortalama mutlak hatası 0,72 TL, ortalama yüzdelik hatası %0,73. README bunu “başarı yüzdesi” olarak adlandırmıyor. Sonuç seçilen hisseye ve çalıştırma verilerine göre yeniden hesaplandığı için %0,73 sabit bir genel başarı oranı değildir.
[Proje bağlantısı](https://github.com/YusufGocen/YapayZeka-HisseSenediFiyatTahmini)
