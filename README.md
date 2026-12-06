# TaskFlow API

Software Persona Node.js backend bitirme projesi. Bir ekipteki görevleri
oluşturmak, çalışanlara atamak, durum ve önceliklerini güncellemek için REST API.

GitHub: https://github.com/gecekodu/taskflow-api

## Kurulum

Node.js 22 veya üstü ve npm gereklidir. Terminali bu klasörde açın:

```sh
npm ci
npm start
```

Adres: `http://127.0.0.1:3000`. Durdurmak için `Ctrl+C` kullanın.
Geliştirme sırasında otomatik yeniden başlatma: `npm run dev`.
PowerShell'de farklı port: `$env:PORT=3001; npm start`.
API yerel bilgisayarda çalışır; frontend veya yayın kurulumu gerektirmez.

## Endpointler

| Metot | Adres | İşlem | Başarılı durum kodu |
| --- | --- | --- | --- |
| GET | `/tasks` | Görevleri listele | 200 |
| GET | `/tasks/:id` | Görev detayını getir | 200 |
| POST | `/tasks` | Görev oluştur | 201 |
| PUT | `/tasks/:id` | Görevin düzenlenebilir alanlarını değiştir | 200 |
| DELETE | `/tasks/:id` | Görevi sil | 204 (boş yanıt) |

POST ve PUT için `Content-Type: application/json` seçin. Örnek gövde:

```json
{
  "title": "Backend projesini tamamla",
  "description": "TaskFlow CRUD işlemlerini test et",
  "status": "pending",
  "priority": "high",
  "assignee": "Emre"
}
```

- `title` ve `assignee`: boş olmayan metin, zorunlu.
- `description`: metin, verilmezse boş metin.
- `status`: `pending`, `in_progress`, `completed`; varsayılan `pending`.
- `priority`: `low`, `medium`, `high`; varsayılan `medium`.
- `id`, `createdAt`, `updatedAt`: sunucu üretir; istemci değiştiremez.
- PUT bir alan yaması değildir: title ve assignee yeniden gönderilir; atlanan
  isteğe bağlı alanlar yukarıdaki varsayılanlarına döner.

Geçersiz veri/JSON: 400. Bulunamayan görev veya endpoint: 404.
100 KB üzeri gövde: 413. Beklenmeyen sunucu hatası: 500.

## Veri saklama ve yapı

Görevler `data/tasks.json` dosyasında tutulur, yeniden başlatmada korunur.
Dosya yoksa ilk eklemede oluşturulur. Bozuk dosya sessizce sıfırlanmaz;
sunucu hatası döner ve hata terminale yazılır.

```text
src/
  app.js                     Middleware ve route bağlantıları
  server.js                  Sunucunun başlatılması
  routes/tasks.js            HTTP işlemleri
  services/taskStore.js      JSON dosyasında okuma ve yazma
  middleware/logger.js       Zaman, metot ve endpoint kaydı
  middleware/validateTask.js  Ek temel veri doğrulama
data/tasks.json               Kalıcı görev verileri
test/api.test.js              Otomatik HTTP testleri
postman/                     İçe aktarılabilir test koleksiyonu
docs/                        Tanıtım ve teslim kontrol listesi
```

Tek Node.js süreci için tasarlanmıştır; aynı dosyayı birden fazla sunucu
süreciyle paylaşmayın. Gerçek kişisel veri veya gizli bilgi girmeyin;
public repodaki örnek veriler de herkese açık olur.

## Testler ve Postman

```sh
npm test
```

Otomatik testler geçici dosyalar kullanır; projenin görev verisini değiştirmez.
CRUD, yeniden yüklemede kalıcılık, hatalı veri ve eşzamanlı eklemeler sınanır.

`postman/TaskFlow.postman_collection.json` dosyasını Postman'e Import ile alın.
Sunucu açıkken istekleri 01–06 sırasıyla gönderin. İlk istek görev oluşturur
ve id'sini koleksiyon değişkenine kaydeder. Son istek silinen görevin artık
bulunmadığını doğrular. Her isteğin Tests/Post-response bölümünde kontroller vardır.

Teslimde otomatik testler Postman ekran görüntülerinin yerine geçmez.
`docs/TESLIM-KONTROL.md` listesini takip edin.

Gerçek Postman testleri ve ekran görüntüleri: [Test sonuçları](docs/TEST-SONUCLARI.md).
Projeyi öğrenerek incelemek için: [Nasıl çalışır?](docs/NASIL-CALISIR.md).

## Kapsam

Zorunlu CRUD, routing, logger ve kurulum/tanıtım belgeleri hazırlanmıştır.
Temel doğrulama ek bir özelliktir. Filtreleme, kullanıcı giriş sistemi,
raporlama ve SQL bağlantısı bu sürümün kapsamında değildir.

Express kullanım kaynağı: https://expressjs.com/en/5x/api/express/
