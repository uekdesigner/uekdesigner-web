# Ziyaretçi sayacı ve yorum bölümü: kurulum

Bu pakette site dosyalarına ek olarak şunlar var: `src/worker.js` (API), `schema.sql` (veritabanı),
`wrangler.jsonc`, `.assetsignore`, `yonetim/` (sayaç ve yorum onay sayfası), `assets/yorumlar.*`, `assets/sayac.js`.
Ana sayfaya (TR ve EN) "Ziyaretçi yorumları" bölümü eklendi; 8 sayfaya sayaç betiği konuldu.

## Başlamadan önce
Cloudflare panelinde `uekdesigner` Worker'ının **Domains** listesine bakın (şimdi 3 kayıt var) ve not alın.
Dağıtımdan sonra aynı kayıtlar duruyor mu kontrol edin. Eksilirse `wrangler.jsonc` içindeki `routes` satırını açın.

## Adımlar (kendi bilgisayarınızda, Node.js kurulu olmalı)
1. Klasörde `npm install`
2. `npx wrangler login`  (tarayıcıda Cloudflare hesabınıza giriş)
3. `npx wrangler d1 create uekdesigner-db`  → çıkan `database_id` değerini `wrangler.jsonc` içindeki `BURAYA_D1_ID_YAZILACAK` yerine yazın
4. `npm run db:canli`  (tabloları canlı veritabanına kurar)
5. Yönetim şifresi belirleyin: `npx wrangler secret put ADMIN_TOKEN`  (uzun ve rastgele olsun; örn. `openssl rand -base64 24`)
6. `npm run deploy`

Sonra: `https://www.uekdesigner.com/yonetim/` adresinde şifrenizle giriş yapıp ziyaretçi sayısını görür,
bekleyen yorumları onaylar veya silersiniz.

## Yerelde deneme
1. `.dev.vars.example` dosyasını `.dev.vars` olarak kopyalayın
2. `npm run db:yerel`
3. `npm run dev`  → http://localhost:8787 (site, API ve yerel veritabanı birlikte çalışır)
4. `npm test`  → Worker mantığını sahte veritabanıyla sınar (wrangler gerekmez)

## Bilmeniz gerekenler
- Bu dağıtım şekli, "dosyaları panelden yükleme" yönteminin yerine geçer: artık değişiklikleri `npm run deploy` ile yayınlarsınız.
- `.gitignore` dosyanıza şunları ekleyin: `node_modules`, `.wrangler`, `.dev.vars`
- Sayaç çerez ve tarayıcı depolaması kullanmaz. Tekil ziyaretçi için IP ve tarayıcı bilgisinden günlük tuzlanmış bir özet
  tutulur (3 günden sonra silinir); ham IP kaydedilmez. Yorum gönderirken hız sınırı için günlük özet saklanır, yorum onaylanınca silinir.
- Yorumlarda ad ve metin herkese açık görünür. Gizlilik metninize (KVKK aydınlatması) bir cümle eklemeniz önerilir.
- Ücretsiz plan sınırları bu kullanım için geniş; yine de ziyaretçi sayısı çok artarsa Cloudflare panelindeki kullanım sayfasına bakın.
