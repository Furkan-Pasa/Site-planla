# Kurulum

Sayfa tamamen statik: build yok, veritabanı yok, sunucu tarafında kod yok. `public/` klasöründeki dosyalar herhangi bir yerde sunulabilir.

```
public/
├── index.html
├── style.css
├── app.js       çizelgeyi çizen kod
├── data.js      tarihler (düzenlenecek dosya)
├── favicon.svg
└── fonts/       Poppins (sayfayla birlikte geliyor, dışarıdan yüklenmiyor)
```

## Bilgisayarda açmak

`public/index.html` dosyasına çift tıklamak yeterli.

## Aynı ağdaki cihazlarla paylaşmak

Telefondan ya da ağdaki başka bir bilgisayardan açmak için (Python kuruluysa):

```bash
cd public
python -m http.server 8000
```

Diğer cihazda tarayıcıya `http://<bu-bilgisayarın-ip-adresi>:8000` yazılır. Windows güvenlik duvarı izin isterse "Özel ağ" için izin verilir. İş bitince komut `Ctrl+C` ile kapatılır; açık kaldığı sürece ağdaki herkes sayfayı açabilir.

## Tarihleri düzenlemek

Tüm veri `public/data.js` içinde. Alanlar dosyanın başında tek tek anlatılıyor, kısaca:

- `AYARLAR` → sayfa başlığı ve görünen tarih aralığı
- `SATIRLAR` → soldaki konular (ALES, KPSS…) ve renkleri
- `OLAYLAR` → çubuklar: hangi satırda, başlangıç ve bitiş tarihi

```js
{ satir: "kpss", yazi: "Başvuru", basla: "2026-05-03", bitis: "2026-05-15" },
{ satir: "kpss", yazi: "Sınav",   basla: "2026-07-14" },   // bitis yoksa tek günlük ◆
```

Tarihler `"YYYY-AA-GG"` biçiminde. Dosya kaydedilip sayfa yenilenince değişiklik görünür. Hatalı bir kayıt varsa sayfada neyin yanlış olduğunu gösteren bir hata kutusu çıkar.

## Yayınlamak

Statik dosya sunan her yer uygun:

- **Cloudflare Pages:** repo bağlanır, build komutu boş bırakılır, yayın klasörü olarak `public` yazılır. En kolay yol.
- **GitHub Pages:** yayın klasörü olarak sadece repo kökü ya da `docs/` seçilebiliyor, `public/` seçilemiyor. Ya `public` klasörünün adı `docs` yapılır (o zaman bu belgedeki `public` geçen yerler de `docs` olur) ya da bir GitHub Actions iş akışıyla `public/` yayınlanır.
- **Kendi sunucu:** web sunucusunun kök klasörü `public/` olarak ayarlanır.

Kendi sunucuda dikkat edilecek tek şey: kök klasör **repo kökü değil `public/` olmalı**, aksi halde `.git` klasörü dışarıdan okunabilir.

Örnek Caddy ayarı:

```
planla.example.com {
	root * /var/www/planla/public
	header {
		Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
		>Cache-Control "no-cache, no-transform"
	}
	file_server
}
```

- `Content-Security-Policy` sayfanın yalnızca kendi dosyalarını yüklemesine izin verir, ek bir güvenlik katmanı. Zorunlu değil; dışarıdan bir kaynak (CDN, font, analytics) eklenirse buraya da eklenmesi gerekir.
- `no-cache` güncellemeden sonra eski dosyaların görünmemesini sağlar.
- `no-transform` aradaki servislerin (CDN, proxy) sayfayı değiştirmesini engeller. Örneğin Cloudflare sayfaya kendi script'ini eklemez (eklese CSP onu engeller, konsolda hata çıkar).
- Baştaki `>` başlığın yanıt yazılırken konmasını sağlar. Böylece `encode` ile sıkıştırma kullanılıyorsa bozulmaz.

## Güncellemek

`data.js` düzenlenir, dosyalar yeniden yüklenir (ya da sunucuda `git pull`). Yeniden başlatılacak bir şey yok.
