# Deadlock Detection - Practitioner Scenario

## 🎯 Senaryo

Sipariş işleme sisteminde oluşan deadlock'ı tespit edin. Sistem belirli işlemlerde donuyor.

## 📋 Belirtiler

- Sistem yoğun saatlerde donuyor
- İşlemler 30 saniye sonra timeout alıyor
- CPU kullanımı düşük ama hiçbir işlem ilerlemiyor
- "Waiting for lock" mesajları sürekli tekrarlanıyor

## 🔧 Kurulum

```bash
npm install
```

## 🧪 Test

```bash
npm test
```

## 📝 Göreviniz

1. `src/services/OrderProcessingService.js` dosyasını inceleyin
2. Deadlock'a neden olan lock sıralamasını bulun
3. Consistent lock ordering uygulayın
4. Lokal'de `npm test` ile testlerin geçtiğinden emin olun
5. Main branch'e Pull Request açın - testler otomatik çalışacak

## 💡 İpucu

- `processOrder`: inventory → payment sırasında lock alıyor
- `refundOrder`: payment → inventory sırasında lock alıyor (TERS!)
- Deadlock: Her iki işlem de diğerinin tuttuğu lock'u bekliyor
- Çözüm: Her iki işlemde de aynı sırada lock alın
