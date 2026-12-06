# TaskFlow — Proje Tanıtımı

## Amaç ve senaryo

Bir yazılım ekibi, çalışanların sorumlu olduğu görevleri ve bu görevlerin
tamamlanma durumlarını takip etmek istemektedir. TaskFlow bu ihtiyacı,
JSON biçiminde veri alan ve döndüren bir REST API ile karşılar.

Görev oluşturulurken başlık, açıklama, sorumlu çalışan, öncelik ve durum
belirlenir. Listeleme ve detay işlemleriyle mevcut işler görüntülenir.
Güncelleme ile görev bilgileri değiştirilir, silme ile görev kaldırılır.
Çalışan ataması metin alanıyla temsil edilir; ayrı kullanıcı/proje modülü yoktur.

## Veri modeli

| Alan | Anlamı |
| --- | --- |
| id | Sunucunun ürettiği benzersiz UUID |
| title | Görev başlığı |
| description | İşin açıklaması |
| assignee | Sorumlu çalışan |
| status | pending / in_progress / completed |
| priority | low / medium / high |
| createdAt | Oluşturulma zamanı (ISO 8601, UTC) |
| updatedAt | Son güncelleme zamanı (ISO 8601, UTC) |

## Teknik tasarım

Node.js üzerinde Express kullanılmıştır. CommonJS modülleriyle HTTP
yönlendirmeleri, middleware ve veri saklama işlemleri ayrılmıştır.
Logger tüm isteklerin zamanını, HTTP metodunu ve endpoint'ini terminale yazar.
JSON middleware gelen gövdeyi ayrıştırır. Ek doğrulama middleware'i temel
alanları kontrol eder. Son katmanda bulunamayan adresler ve hatalar ele alınır.

Veriler JSON dosyasında saklanır. Değişiklikler tek süreç içinde sıraya alınır;
önce geçici dosyaya yazılır, sonra asıl dosyanın yerine taşınır.
Bu tasarım küçük bir eğitim projesine uygundur; çok süreçli üretim sistemi değildir.

## API ve doğrulama

`POST /tasks`, `GET /tasks`, `GET /tasks/:id`, `PUT /tasks/:id` ve
`DELETE /tasks/:id` uçları kullanılır. Oluşturmada 201, silmede 204,
başarılı okuma ve güncellemede 200 dönülür. Hatalı girdiler 400,
bulunamayan kaynaklar 404 ile bildirilir.

Otomatik HTTP testleri CRUD akışını, kalıcılığı, hatalı girdileri ve eşzamanlı
kayıtları kontrol eder. İçe aktarılabilir Postman koleksiyonu hazırlanmıştır.
Postman üzerinde altı istek çalıştırılmış; beş temel işlem ve silinme
kontrolünün gerçek ekran görüntüleri `docs/screenshots/` dizinine eklenmiştir.
Sonuçların ayrıntıları `docs/TEST-SONUCLARI.md` belgesindedir.
