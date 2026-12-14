# Başvurum

İş başvurularını takip etmek için bir REST API. Uzun vadeli hedef, AI destekli bir başvuru asistanı: iş ilanını okuyup gereken becerileri çıkaracak ve CV ile eşleştirecek.

Şu anki sürüm **v0.1**: başvuru CRUD API'si, PostgreSQL ve otomatik testler.

## Teknolojiler

- Node.js, Express 5
- PostgreSQL 16 (`pg`)
- Jest, Supertest

## Özellikler (v0.1)

- Başvuru ekleme, listeleme, tek kayıt getirme, güncelleme ve silme
- Durum takibi: `applied`, `interview`, `offer`, `rejected`
- Girdi doğrulama ve anlaşılır hata mesajları (400 / 404 / 500)
- Ayrı test veritabanı ile 18 otomatik test
- SQL injection'a karşı parametreli sorgular

## API

| Metot | Yol | Açıklama | Başarılı yanıt |
|---|---|---|---|
| GET | `/health` | Sunucu durumu | 200 |
| POST | `/applications` | Yeni başvuru ekler | 201 |
| GET | `/applications` | Tüm başvuruları listeler (en yeni önce) | 200 |
| GET | `/applications/:id` | Tek başvuruyu getirir | 200 |
| PATCH | `/applications/:id` | Gönderilen alanları günceller | 200 |
| DELETE | `/applications/:id` | Başvuruyu siler | 204 |

Örnek istek:

```bash
curl -X POST http://localhost:7777/applications \
  -H "Content-Type: application/json" \
  -d '{"company":"Acme","position":"Junior Backend Developer"}'
```

Alanlar: `company` ve `position` zorunlu. `status` (varsayılan `applied`), `applied_at` (varsayılan bugün, `YYYY-MM-DD`), `job_url` ve `notes` isteğe bağlı.

## Kurulum

Gereksinimler: Node.js 20+, PostgreSQL 16

```bash
git clone https://github.com/ranatnrvrd03/basvurum.git
cd basvurum
npm install
```

Veritabanını ve kullanıcıyı oluştur:

```bash
sudo -u postgres psql -c "CREATE USER basvurum_user WITH PASSWORD 'şifren';"
sudo -u postgres psql -c "CREATE DATABASE basvurum OWNER basvurum_user;"
for file in db/migrations/*.sql; do psql -h localhost -U basvurum_user -d basvurum -v ON_ERROR_STOP=1 -f "$file"; done
```

Ortam değişkenleri:

```bash
cp .env.example .env
```

`.env` içinde `DB_PASSWORD` değerini doldur, sonra sunucuyu başlat:

```bash
npm run dev
```

## Testler

Testler ayrı bir veritabanında çalışır ve her testten önce tabloyu temizler:

```bash
sudo -u postgres psql -c "CREATE DATABASE basvurum_test OWNER basvurum_user;"
for file in db/migrations/*.sql; do psql -h localhost -U basvurum_user -d basvurum_test -v ON_ERROR_STOP=1 -f "$file"; done
cp .env.example .env.test
```

`.env.test` içinde `DB_PASSWORD` değerini doldur ve `DB_NAME=basvurum_test` yap, sonra testleri çalıştır:

```bash
npm test
```

## Yol haritası

- [x] **v0.1**: Başvuru CRUD API + PostgreSQL + testler
- [ ] **v0.2**: JWT ile kimlik doğrulama + GitHub Actions CI
- [ ] **v0.3**: Docker + canlıya alma
- [ ] **v0.4**: AI ile ilan okuma ve beceri eşleştirme
- [ ] **v0.5**: Hatırlatmalar + istatistikler