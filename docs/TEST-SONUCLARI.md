# TaskFlow test sonuçları

Kontrol tarihi: 6 Aralık 2026.

## Kurulum ve otomatik test

`npm ci --offline --no-audit --no-fund` başarıyla tamamlandı.
Ardından `npm test` çalıştırıldı: 3 senaryo başarılı, 0 başarısız.

1. CRUD akışı, logger çağrıları ve yeni uygulama örneğinde dosyadan okuma.
2. Geçersiz alanlar, bozuk JSON ve bulunamayan adresler.
3. Aynı anda gönderilen 15 görevin benzersiz kimliklerle kaydedilmesi.

Testler geçici dosyalarda çalışır; uygulamadaki örnek görevleri değiştirmez.

## Postman ile gerçek HTTP akışı

Çalışan yerel API'ye Postman masaüstü uygulamasından istekler gönderildi.
Bu akışta oluşturulan görev kimliği:
`171080f4-8926-4272-943f-baedf5afa8f7`.

| Adım | İstek | Gözlenen sonuç |
| --- | --- | --- |
| 1 | POST /tasks | 201 Created, yeni görev ve kimlik döndü |
| 2 | GET /tasks | 200 OK, önceki örnek görev ve yeni görev listelendi |
| 3 | GET /tasks/:id | 200 OK, oluşturulan görev görüntülendi |
| 4 | PUT /tasks/:id | 200 OK, durum completed ve açıklama güncellendi |
| 5 | DELETE /tasks/:id | 204 No Content, yanıt gövdesi boş |
| 6 | GET /tasks/:id | 404 Not Found, görev artık bulunamadı |

Son adımdaki 404 beklenen sonuçtur; silme işleminin gerçekleştiğini gösterir.
Postman'in Test Results görünümünde `HTTP 404` kontrolü PASSED olarak doğrulandı.
Diğer beş adımın durum kodu ve gövdesi yanıt ekranlarından doğrulandı;
bu belge onların Postman test betikleri için ayrıca bir geçiş sonucu iddia etmez.

Test sonunda sadece bu akışta oluşturulan görev silindi. Önceden var olan
örnek görev korunmuştur. `taskId` artık silinmiş göreve işaret ettiği için
koleksiyonu yeniden denemek için 01 numaralı istekten başlayın.

## Ekran görüntüleri

### 1. Görev oluşturma

![Postman görev oluşturma, 201](screenshots/01-gorev-olusturma-201.png)

### 2. Görev listeleme

![Postman görev listesi, 200](screenshots/02-gorev-listeleme-200.png)

### 3. Görev detayı

![Postman görev detayı, 200](screenshots/03-gorev-detay-200.png)

### 4. Görev güncelleme

![Postman görev güncelleme, 200](screenshots/04-gorev-guncelleme-200.png)

### 5. Görev silme

![Postman görev silme, 204](screenshots/05-gorev-silme-204.png)

### 6. Silinme kontrolü

![Postman silinen görev sorgusu, 404](screenshots/06-silinme-kontrolu-404.png)

### 7. Beklenen 404 test sonucu

![Postman HTTP 404 kontrolü başarılı](screenshots/07-postman-404-test-sonucu.png)
