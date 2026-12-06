# TaskFlow nasıl çalışır?

Bu proje, bir görev takip sisteminin backend bölümüdür. Henüz form veya
butonlardan oluşan özel bir arayüzü yoktur. Görevleri kaydeden ve istenince
geri veren bir programdır. Postman bu programı denemek için kullanılır.

## Bir isteğin yolculuğu

1. `npm start`, `src/server.js` dosyasını çalıştırır ve sunucu başlar.
2. Postman bir HTTP isteği gönderir. Örneğin `POST /tasks`, görev ekleme isteğidir.
3. `logger.js` isteğin zamanını, metodunu ve adresini terminale yazar.
4. `express.json()` gönderdiğimiz JSON metnini JavaScript nesnesine çevirir.
5. `routes/tasks.js`, isteğin hangi işlemle karşılanacağını belirler.
6. Ekleme veya güncellemede `validateTask.js` alanları kontrol eder.
7. `taskStore.js` görevleri `data/tasks.json` dosyasından okur veya oraya yazar.
8. Sunucu bir durum kodu ve gerekiyorsa JSON yanıtı gönderir.

Örneğin title ve assignee gönderilirse görev eklenebilir. Sunucu bu göreve
benzersiz bir id ve tarihleri ekler. `201 Created`, yeni görevin oluşturulduğu
anlamına gelir. Sonra `GET /tasks` ile bu görev listede görülebilir.

## İstek türleri

| Tür | Günlük dilde anlamı | Bu projedeki örnek |
| --- | --- | --- |
| GET | Göster | Görevleri veya tek görevi getir |
| POST | Oluştur | Yeni görev ekle |
| PUT | Değiştir | Görev bilgilerini güncelle |
| DELETE | Sil | Görevi kaldır |

`/tasks` bütün görevlerin adresidir. `/tasks/bir-kimlik` ise tek görevi seçer.
Kimlik bir sıra numarası değildir; UUID biçiminde benzersiz bir metindir.

## Postman terimleri

- Collection (koleksiyon): Hazırlanmış isteklerin klasörü.
- Body (gövde): Sunucuya gönderdiğimiz veya sunucudan aldığımız bilgiler.
- Send: İsteği gönderir. POST isteğini tekrar göndermek yeni görev oluşturur.
- baseUrl: API'nin ortak adresi, `http://127.0.0.1:3000`.
- taskId: Son oluşturulan görevin kimliği; sonraki isteklerde kullanılır.
- Test Results: Postman betiklerinin kontrol sonuçları.

`200` başarılı okuma/güncelleme, `201` oluşturma, `204` boş yanıtla başarılı
silme, `400` geçersiz istek, `404` bulunamayan görev/adres demektir.
Silme işleminden sonra aynı görevi sorguladığımızda 404 dönmesi doğrudur.

## Kodları hangi sırayla incelemelisin?

Önce `src/server.js`, sonra `src/app.js`, ardından `src/routes/tasks.js`
dosyalarını oku. Böylece sunucunun nasıl başladığını ve GET/POST/PUT/DELETE
isteklerinin nereye gittiğini görürsün. Sonra middleware dosyalarını ve
`src/services/taskStore.js` dosyasını incele.

Projeyi açıklarken şu dört soruyu cevaplayabilmen iyi bir başlangıçtır:

1. GET ve POST arasındaki fark ne?
2. Sunucu kapanıp açıldığında görevler neden kaybolmuyor?
3. Middleware istek akışının hangi aşamasında çalışıyor?
4. Bir görevi güncellemek için neden id gerekiyor?
