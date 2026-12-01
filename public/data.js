// =====================================================================
//  ZAMAN ÇİZELGESİ VERİLERİ — düzenleyeceğin tek dosya bu
// =====================================================================
//
//  Tarih biçimi her yerde: "YYYY-AA-GG"   (ör. "2027-04-18")
//
//  SATIRLAR → her konu bir satır
//    id   : kısa anahtar (OLAYLAR'da "satir" olarak kullanılır)
//    ad   : solda görünen isim
//    renk : satırdaki çubukların rengi
//
//  OLAYLAR → satırların içindeki çubuklar / işaretler
//    satir : hangi satıra ait (SATIRLAR'daki id)
//    yazi  : çubuğun üstündeki metin
//    basla : başlangıç tarihi
//    bitis : bitiş tarihi (yazmazsan tek günlük işaret ◆ olur)
//    not   : (isteğe bağlı) üzerine gelince görünen ek bilgi
//    stil  : (isteğe bağlı) "acik"    → daha soluk
//                           "kesikli" → kesin olmayan / tahmini
//    renk  : (isteğe bağlı) sadece bu olay için farklı renk
//    alt   : (isteğe bağlı) true → satırın en altındaki ayrı şeride koy
//    gizle : (isteğe bağlı) true → dosyada durur ama sayfada görünmez
//    siradaki : (isteğe bağlı) false → üstteki "Sıradakiler" şeridinde gösterme
//    serit : (isteğe bağlı) satır içinde sabit şerit numarası (0 en üst); çakışma kontrolü yapılmaz
//    grup, grupSira : (isteğe bağlı) aynı gruptakiler hep alt alta durur;
//                     grupSira 0 en üstte, 1 onun altında...
//
//  Bir satırda olaylar çakışırsa otomatik alt alta dizilir.
//  Sıralama önemli değil; istediğin yere ekleyebilirsin.
// =====================================================================

const AYARLAR = {
  baslik: "Zaman Çizelgesi",
  guncelleme: "2026-12-01", // veriyi değiştirdikçe bugünün tarihini yaz (başlığın yanında görünür)
  baslangic: "2024-04-01", // görünen ilk gün (boş bırakırsan otomatik)
  bitis: "2029-01-31",     // görünen son gün (boş bırakırsan otomatik)
};

const SATIRLAR = [
  { id: "ales",     ad: "ALES",     renk: "#f6a95c" },
  { id: "yds",      ad: "YDS",      renk: "#b9a8f2" },
  { id: "yokdil",   ad: "YÖKDİL",   renk: "#9fd3f5" },
  { id: "kpss",     ad: "KPSS",     renk: "#f287d9" },
  { id: "hizmet",   ad: "Hizmet süresi", renk: "#a8d5a2" },
  { id: "askerlik", ad: "Askerlik", renk: "#a8d5a2" },
];

const OLAYLAR = [
  // ---------------- KPSS 2024 (Lisans) ----------------
  //  2025'te KPSS Lisans yapılmadı.
  { satir: "kpss", yazi: "KPSS Lisans Başvuru", basla: "2024-05-03", bitis: "2024-05-15" },
  { satir: "kpss", yazi: "GY-GK Sınavı",        basla: "2024-07-14" },
  { satir: "kpss", yazi: "Alan Bilgisi",        basla: "2024-07-20", bitis: "2024-07-21", stil: "acik" },
  { satir: "kpss", yazi: "Sonuç",               basla: "2024-08-23", stil: "acik" },

  // =================================================================
  //  2026 — ÖSYM (gerçekleşen tarihler; e-sınavlar ve EKPSS hariç)
  // =================================================================

  // ---------------- ALES 2026 ----------------
  { satir: "ales", yazi: "ALES/1 Başvuru", basla: "2026-03-25", bitis: "2026-04-02" },
  { satir: "ales", yazi: "Geç başvuru",    basla: "2026-04-09", stil: "acik" },
  { satir: "ales", yazi: "ALES/1 Sınav",   basla: "2026-05-10" },
  { satir: "ales", yazi: "Sonuç",          basla: "2026-06-05", stil: "acik" },

  { satir: "ales", yazi: "ALES/2 Başvuru", basla: "2026-06-10", bitis: "2026-06-18" },
  { satir: "ales", yazi: "Geç başvuru",    basla: "2026-06-25", stil: "acik" },
  { satir: "ales", yazi: "ALES/2 Sınav",   basla: "2026-08-02", not: "26 Temmuz'dan ertelendi (NATO Zirvesi)" },
  { satir: "ales", yazi: "Sonuç",          basla: "2026-08-14", stil: "acik" },

  { satir: "ales", yazi: "ALES/3 Başvuru", basla: "2026-10-07", bitis: "2026-10-15" },
  { satir: "ales", yazi: "Geç başvuru",    basla: "2026-10-21", stil: "acik" },
  { satir: "ales", yazi: "ALES/3 Sınav",   basla: "2026-11-29" },
  { satir: "ales", yazi: "Sonuç",          basla: "2026-12-17", stil: "acik" },

  // ---------------- YDS 2026 ----------------
  { satir: "yds", yazi: "YDS/1 Başvuru", basla: "2026-02-18", bitis: "2026-02-26" },
  { satir: "yds", yazi: "Geç başvuru",   basla: "2026-03-04", stil: "acik" },
  { satir: "yds", yazi: "YDS/1 Sınav",   basla: "2026-04-05" },
  { satir: "yds", yazi: "Sonuç",         basla: "2026-04-30", stil: "acik", not: "Takvimdeki tarih; sonuçlar bundan biraz önce açıklandı" },

  { satir: "yds", yazi: "YDS/2 Başvuru", basla: "2026-09-30", bitis: "2026-10-08" },
  { satir: "yds", yazi: "Geç başvuru",   basla: "2026-10-14", stil: "acik" },
  { satir: "yds", yazi: "YDS/2 Sınav",   basla: "2026-11-22" },
  { satir: "yds", yazi: "Sonuç",         basla: "2026-12-10", stil: "acik" },

  // ---------------- YÖKDİL 2026 ----------------
  { satir: "yokdil", yazi: "YÖKDİL/1 Başvuru", basla: "2026-01-21", bitis: "2026-01-29" },
  { satir: "yokdil", yazi: "Geç başvuru",      basla: "2026-02-04", stil: "acik" },
  { satir: "yokdil", yazi: "YÖKDİL/1 Sınav",   basla: "2026-03-08" },
  { satir: "yokdil", yazi: "Sonuç",            basla: "2026-03-18", stil: "acik", not: "Takvimde 8 Nisan'dı, erken açıklandı" },

  { satir: "yokdil", yazi: "YÖKDİL/2 Başvuru", basla: "2026-06-16", bitis: "2026-06-24" },
  { satir: "yokdil", yazi: "Geç başvuru",      basla: "2026-06-30", stil: "acik" },
  { satir: "yokdil", yazi: "YÖKDİL/2 Sınav",   basla: "2026-08-09", not: "2 Ağustos'tan ertelendi (NATO Zirvesi)" },
  { satir: "yokdil", yazi: "Sonuç",            basla: "2026-08-20", stil: "acik", not: "Takvimde 26 Ağustos'tu, erken açıklandı" },

  // ---------------- KPSS 2026 (Lisans) ----------------
  { satir: "kpss", yazi: "KPSS Lisans Başvuru", basla: "2026-07-01", bitis: "2026-07-13" },
  { satir: "kpss", yazi: "Geç başvuru",         basla: "2026-07-22", bitis: "2026-07-23", stil: "acik" },
  { satir: "kpss", yazi: "GY-GK Sınavı",        basla: "2026-09-06" },
  { satir: "kpss", yazi: "Alan Bilgisi",        basla: "2026-09-12", bitis: "2026-09-13", stil: "acik" },
  { satir: "kpss", yazi: "Sonuç",               basla: "2026-10-07", stil: "acik" },

  // =================================================================
  //  2027 — ÖSYM (ÖSYM 2027 sınav takvimi)
  // =================================================================

  // ---------------- ALES 2027 ----------------
  { satir: "ales", yazi: "ALES/1 Başvuru", basla: "2027-02-24", bitis: "2027-03-04" },
  { satir: "ales", yazi: "Geç başvuru",    basla: "2027-03-17", stil: "acik" },
  { satir: "ales", yazi: "ALES/1 Sınav",   basla: "2027-04-18" },
  { satir: "ales", yazi: "Sonuç",          basla: "2027-05-07", stil: "acik" },

  { satir: "ales", yazi: "ALES/2 Başvuru", basla: "2027-05-25", bitis: "2027-06-02" },
  { satir: "ales", yazi: "Geç başvuru",    basla: "2027-06-09", stil: "acik" },
  { satir: "ales", yazi: "ALES/2 Sınav",   basla: "2027-07-11" },
  { satir: "ales", yazi: "Sonuç",          basla: "2027-07-30", stil: "acik" },

  { satir: "ales", yazi: "ALES/3 Başvuru", basla: "2027-10-12", bitis: "2027-10-20" },
  { satir: "ales", yazi: "Geç başvuru",    basla: "2027-10-27", stil: "acik" },
  { satir: "ales", yazi: "ALES/3 Sınav",   basla: "2027-11-28" },
  { satir: "ales", yazi: "Sonuç",          basla: "2027-12-17", stil: "acik" },

  // ---------------- YDS 2027 ----------------
  { satir: "yds", yazi: "YDS/1 Başvuru", basla: "2027-02-03", bitis: "2027-02-11" },
  { satir: "yds", yazi: "Geç başvuru",   basla: "2027-02-18", stil: "acik" },
  { satir: "yds", yazi: "YDS/1 Sınav",   basla: "2027-03-28" },
  { satir: "yds", yazi: "Sonuç",         basla: "2027-04-21", stil: "acik" },

  { satir: "yds", yazi: "YDS/2 Başvuru", basla: "2027-10-05", bitis: "2027-10-13" },
  { satir: "yds", yazi: "Geç başvuru",   basla: "2027-10-20", stil: "acik" },
  { satir: "yds", yazi: "YDS/2 Sınav",   basla: "2027-11-21" },
  { satir: "yds", yazi: "Sonuç",         basla: "2027-12-10", stil: "acik" },

  // ---------------- YÖKDİL 2027 ----------------
  { satir: "yokdil", yazi: "YÖKDİL/1 Başvuru", basla: "2027-01-12", bitis: "2027-01-20" },
  { satir: "yokdil", yazi: "Geç başvuru",      basla: "2027-01-28", stil: "acik" },
  { satir: "yokdil", yazi: "YÖKDİL/1 Sınav",   basla: "2027-02-28" },
  { satir: "yokdil", yazi: "Sonuç",            basla: "2027-03-26", stil: "acik" },

  { satir: "yokdil", yazi: "YÖKDİL/2 Başvuru", basla: "2027-06-08", bitis: "2027-06-16" },
  { satir: "yokdil", yazi: "Geç başvuru",      basla: "2027-06-23", stil: "acik" },
  { satir: "yokdil", yazi: "YÖKDİL/2 Sınav",   basla: "2027-07-25" },
  { satir: "yokdil", yazi: "Sonuç",            basla: "2027-08-13", stil: "acik" },

  // ---------------- KPSS 2027 (Lisans / A Grubu) ----------------
  { satir: "kpss", yazi: "KPSS Lisans Başvuru", basla: "2027-07-08", bitis: "2027-07-19" },
  { satir: "kpss", yazi: "Geç başvuru",         basla: "2027-07-28", bitis: "2027-07-29", stil: "acik" },
  { satir: "kpss", yazi: "GY-GK Sınavı",        basla: "2027-09-12" },
  { satir: "kpss", yazi: "Alan Bilgisi",        basla: "2027-09-18", bitis: "2027-09-19", stil: "acik" },
  { satir: "kpss", yazi: "Sonuç",               basla: "2027-10-13", stil: "acik" },

  // =================================================================
  //  ASKERLİK — 1. grup / yedek subay-astsubay akışı
  //  1. Başvuru aralığı (yoklama + tercih)  2. Sınıflandırma sonucu
  //  Sevk belgesi: sonuç gününden itibaren, en geç katılıştan 3 gün önce
  //  Birliğe katılış: askerliğin başladığı gün
  // =================================================================

  // ---------------- 2026 (MSB takvimi) ----------------
  { satir: "askerlik", yazi: "Şubat'26 · 1. Başvuru (yoklama + tercih)", basla: "2025-09-01", bitis: "2025-11-30",
    not: "Bu aralıkta yoklama ve celp tercihi yapılır" },
  { satir: "askerlik", yazi: "Şubat'26 · 2. Sınıflandırma sonucu", basla: "2026-01-29", stil: "acik" },
  { satir: "askerlik", yazi: "Şubat'26 · Sevk belgesi", basla: "2026-01-29", bitis: "2026-02-02", stil: "acik",
    not: "1. grup (yedek subaylar her zaman 1. grupta): sonuç gününden itibaren alınır, en geç katılıştan 3 gün önce" },
  { satir: "askerlik", yazi: "Şubat'26 · Birliğe katılış", basla: "2026-02-05",
    not: "Askerliğin başladığı gün · 2. grup er: 5 Mart · 3. grup er: 2 Nisan" },
  { satir: "askerlik", yazi: "Mayıs'26 · 1. Başvuru (yoklama + tercih)", basla: "2025-12-01", bitis: "2026-02-28",
    not: "Bu aralıkta yoklama ve celp tercihi yapılır" },
  { satir: "askerlik", yazi: "Mayıs'26 · 2. Sınıflandırma sonucu", basla: "2026-04-17", stil: "acik" },
  { satir: "askerlik", yazi: "Mayıs'26 · Sevk belgesi", basla: "2026-04-17", bitis: "2026-04-19", stil: "acik",
    not: "1. grup (yedek subaylar her zaman 1. grupta): sonuç gününden itibaren alınır, en geç katılıştan 3 gün önce" },
  { satir: "askerlik", yazi: "Mayıs'26 · Birliğe katılış", basla: "2026-04-22",
    not: "Askerliğin başladığı gün · 2. grup er: 4 Haziran · 3. grup er: 2 Temmuz" },
  { satir: "askerlik", yazi: "Ağustos'26 · 1. Başvuru (yoklama + tercih)", basla: "2026-03-01", bitis: "2026-05-31",
    not: "Bu aralıkta yoklama ve celp tercihi yapılır" },
  { satir: "askerlik", yazi: "Ağustos'26 · 2. Sınıflandırma sonucu", basla: "2026-07-30", stil: "acik" },
  { satir: "askerlik", yazi: "Ağustos'26 · Sevk belgesi", basla: "2026-07-30", bitis: "2026-08-03", stil: "acik",
    not: "1. grup (yedek subaylar her zaman 1. grupta): sonuç gününden itibaren alınır, en geç katılıştan 3 gün önce" },
  { satir: "askerlik", yazi: "Ağustos'26 · Birliğe katılış", basla: "2026-08-06",
    not: "Askerliğin başladığı gün · 2. grup er: 3 Eylül · 3. grup er: 1 Ekim" },
  { satir: "askerlik", yazi: "Kasım'26 · 1. Başvuru (yoklama + tercih)", basla: "2026-06-01", bitis: "2026-08-31",
    not: "Bu aralıkta yoklama ve celp tercihi yapılır" },
  { satir: "askerlik", yazi: "Kasım'26 · 2. Sınıflandırma sonucu", basla: "2026-10-27", stil: "acik" },
  { satir: "askerlik", yazi: "Kasım'26 · Sevk belgesi", basla: "2026-10-27", bitis: "2026-11-02", stil: "acik",
    not: "1. grup (yedek subaylar her zaman 1. grupta): sonuç gününden itibaren alınır, en geç katılıştan 3 gün önce" },
  { satir: "askerlik", yazi: "Kasım'26 · Birliğe katılış", basla: "2026-11-05",
    not: "Askerliğin başladığı gün · 2. grup er: 3 Aralık · 3. grup er: 7 Ocak 2027" },

  // ---------------- 2027 ----------------
  //  Kesin: Şubat'27 başvuru son günü 30 Kasım 2026 (MSB duyurusu, 18 Kasım 2026).
  //  Geri kalan 2027 tarihleri MSB'nin 2027 takvimi henüz yayımlanmadığı için 2026 düzenine göre tahmini.
  { satir: "askerlik", yazi: "Şubat'27 · 1. Başvuru (yoklama + tercih)", basla: "2026-09-01", bitis: "2026-11-30",
    not: "Son gün 30 Kasım 2026 kesin (MSB, 18 Kasım 2026 duyurusu). Başlangıç günü 2026 düzenine göre varsayım" },
  { satir: "askerlik", yazi: "Şubat'27 · 2. Sınıflandırma sonucu (tahmini)", basla: "2027-01-28", stil: "kesikli" },
  { satir: "askerlik", yazi: "Şubat'27 · Sevk belgesi (tahmini)", basla: "2027-01-28", bitis: "2027-02-01", stil: "kesikli",
    not: "1. grup (yedek subaylar her zaman 1. grupta): sonuç gününden itibaren alınır, en geç katılıştan 3 gün önce" },
  { satir: "askerlik", yazi: "Şubat'27 · Birliğe katılış (tahmini)", basla: "2027-02-04", stil: "kesikli",
    not: "Askerliğin başladığı gün (tahmini)" },
  { satir: "askerlik", yazi: "Mayıs'27 · 1. Başvuru (yoklama + tercih) (tahmini)", basla: "2026-12-01", bitis: "2027-02-28", stil: "kesikli",
    not: "Bu aralıkta yoklama ve celp tercihi yapılır (tahmini)" },
  { satir: "askerlik", yazi: "Mayıs'27 · 2. Sınıflandırma sonucu (tahmini)", basla: "2027-04-16", stil: "kesikli" },
  { satir: "askerlik", yazi: "Mayıs'27 · Sevk belgesi (tahmini)", basla: "2027-04-16", bitis: "2027-04-18", stil: "kesikli",
    not: "1. grup (yedek subaylar her zaman 1. grupta): sonuç gününden itibaren alınır, en geç katılıştan 3 gün önce" },
  { satir: "askerlik", yazi: "Mayıs'27 · Birliğe katılış (tahmini)", basla: "2027-04-21", stil: "kesikli",
    not: "Askerliğin başladığı gün (tahmini; 2026'da 22 Nisan'dı)" },

];

// 2027 celpleri — hizmet süresi (tahmini: 2026 katılış gününün 2027'de haftanın aynı gününe denk geleni)
OLAYLAR.push(
  { satir: "hizmet", serit: 1, yazi: "Mayıs'27 celbi · 12 ay (tahmini)", basla: "2027-04-21", bitis: "2028-04-20", stil: "kesikli",
    not: "Katılış ~21 Nisan 2027 → terhis ~21 Nisan 2028 (tahmini)" },
  { satir: "hizmet", serit: 1, yazi: "Mayıs'27 · 12 ay terhis (tahmini)", basla: "2028-04-21", stil: "kesikli" },
);

// 2026 celpleri (katılış tarihleri MSB takviminden, kesin)
OLAYLAR.push(
  { satir: "hizmet", serit: 0, yazi: "Şubat'26 celbi · 12 ay", basla: "2026-02-05", bitis: "2027-02-04", stil: "acik",
    not: "Katılış 05.02.2026 → terhis ~5 Şubat 2027" },
  { satir: "hizmet", serit: 1, yazi: "Mayıs'26 celbi · 12 ay", basla: "2026-04-22", bitis: "2027-04-21", stil: "acik",
    not: "Katılış 22.04.2026 → terhis ~22 Nisan 2027" },
  { satir: "hizmet", serit: 2, yazi: "Ağustos'26 celbi · 12 ay", basla: "2026-08-06", bitis: "2027-08-05", stil: "acik",
    not: "Katılış 06.08.2026 → terhis ~6 Ağustos 2027" },
  { satir: "hizmet", serit: 3, yazi: "Kasım'26 celbi · 12 ay", basla: "2026-11-05", bitis: "2027-11-04", stil: "acik",
    not: "Katılış 05.11.2026 → terhis ~5 Kasım 2027" },
);

OLAYLAR.push(
  { satir: "hizmet", serit: 0, yazi: "Şubat'27 celbi · 12 ay (tahmini)", basla: "2027-02-04", bitis: "2028-02-03", stil: "kesikli",
    not: "Katılış ~4 Şubat 2027 → terhis ~4 Şubat 2028 (tahmini)" },
  { satir: "hizmet", serit: 0, yazi: "Şubat'27 · 12 ay terhis (tahmini)", basla: "2028-02-04", stil: "kesikli" },

  { satir: "hizmet", serit: 2, yazi: "Ağustos'27 celbi · 12 ay (tahmini)", basla: "2027-08-05", bitis: "2028-08-04", stil: "kesikli",
    not: "Katılış ~5 Ağustos 2027 → terhis ~5 Ağustos 2028 (tahmini; 2026'da katılış 6 Ağustos'tu)" },
  { satir: "hizmet", serit: 2, yazi: "Ağustos'27 · 12 ay terhis (tahmini)", basla: "2028-08-05", stil: "kesikli" },
  { satir: "hizmet", serit: 3, yazi: "Kasım'27 celbi · 12 ay (tahmini)", basla: "2027-11-04", bitis: "2028-11-03", stil: "kesikli",
    not: "Katılış ~4 Kasım 2027 → terhis ~4 Kasım 2028 (tahmini; 2026'da katılış 5 Kasım'dı)" },
  { satir: "hizmet", serit: 3, yazi: "Kasım'27 · 12 ay terhis (tahmini)", basla: "2028-11-04", stil: "kesikli" },
);

// =====================================================================
//  KPSS MERKEZİ ATAMA — KPSS satırının içinde, sınavların altındaki şeritte
//  (alt: true + aynı grup → hep tek şeritte, yan yana)
// =====================================================================
OLAYLAR.push(
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2024/1 tercih", basla: "2024-07-11", bitis: "2024-07-18" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2024/1 sonuç", basla: "2024-07-29", stil: "acik" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2024/2 tercih", basla: "2024-12-19", bitis: "2024-12-26" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2024/2 sonuç", basla: "2025-01-02", stil: "acik",
    not: "Bazı kaynaklarda 3 Ocak geçiyor" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2025/1 tercih", basla: "2025-07-10", bitis: "2025-07-17" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2025/1 sonuç", basla: "2025-07-24", stil: "acik" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2025/2 tercih", basla: "2025-12-18", bitis: "2025-12-25" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2025/2 sonuç", basla: "2026-01-07", stil: "acik" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2026/1 tercih", basla: "2026-07-09", bitis: "2026-07-16" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2026/1 sonuç", basla: "2026-07-24", stil: "acik" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2026/2 tercih", basla: "2026-12-17", bitis: "2026-12-24" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2026/2 sonuç (tahmini)", basla: "2027-01-07", stil: "kesikli",
    not: "Tercih tarihleri açıklandı; sonuç tarihi 2025/2'ye göre tahmini" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2027/1 tercih (tahmini)", basla: "2027-07-09", bitis: "2027-07-16", stil: "kesikli" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2027/1 sonuç (tahmini)", basla: "2027-07-24", stil: "kesikli",
    not: "2026/1 tarihleri kopyalandı (tahmini)" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2027/2 tercih (tahmini)", basla: "2027-12-17", bitis: "2027-12-24", stil: "kesikli" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2027/2 sonuç (tahmini)", basla: "2028-01-07", stil: "kesikli",
    not: "2026/2 tarihleri kopyalandı (tahmini)" },
);

// =====================================================================
//  KPSS 2028 — TAHMİNİ (2026 tarihleri, aynı haftanın aynı gününe kaydırıldı)
// =====================================================================
OLAYLAR.push(
  { satir: "kpss", yazi: "KPSS Lisans Başvuru (tahmini)", basla: "2028-06-29", bitis: "2028-07-11", stil: "kesikli" },
  { satir: "kpss", yazi: "Geç başvuru (tahmini)",         basla: "2028-07-20", bitis: "2028-07-21", stil: "kesikli" },
  { satir: "kpss", yazi: "GY-GK Sınavı (tahmini)",        basla: "2028-09-03", stil: "kesikli" },
  { satir: "kpss", yazi: "Alan Bilgisi (tahmini)",        basla: "2028-09-09", bitis: "2028-09-10", stil: "kesikli" },
  { satir: "kpss", yazi: "Sonuç (tahmini)",               basla: "2028-10-05", stil: "kesikli" },

  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2028/1 tercih (tahmini)", basla: "2028-07-06", bitis: "2028-07-13", stil: "kesikli" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2028/1 sonuç (tahmini)", basla: "2028-07-21", stil: "kesikli" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "Atama 2028/2 tercih (tahmini)", basla: "2028-12-14", bitis: "2028-12-21", stil: "kesikli" },
  { satir: "kpss", alt: true, grup: "atama", renk: "#ffb3de", yazi: "2028/2 sonuç (tahmini)", basla: "2029-01-04", stil: "kesikli" },
);

// =====================================================================
//  OTOMATİK: Sınavlar arası çalışma süreleri
//  Aşağıyı düzenlemene gerek yok. Bir satırdaki tek günlük olaylardan
//  adında "Sınav" geçenleri bulur, ardışık iki sınavın arasına
//  aynı satırın en altındaki şeritte bir çubuk çizer. Sınav ekleyip silince
//  çubuklar kendiliğinden güncellenir.
// =====================================================================
const CALISMA_SATIRLARI = ["ales", "yds", "yokdil", "kpss"];

(function () {
  const gun = (t) => { const [y, a, g] = t.split("-").map(Number); return Date.UTC(y, a - 1, g) / 86400000; };
  const tarih = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
  for (const satir of CALISMA_SATIRLARI) {
    const sinavlar = OLAYLAR
      .filter((o) => o.satir === satir && !o.bitis && /Sınav/.test(o.yazi || ""))
      .map((o) => ({ ad: o.yazi.replace(/\s*\(tahmini\)/i, ""), tahmini: /tahmini/i.test(o.yazi), n: gun(o.basla) }))
      .sort((a, b) => a.n - b.n);
    for (let i = 1; i < sinavlar.length; i++) {
      const once = sinavlar[i - 1], sonra = sinavlar[i];
      const sure = sonra.n - once.n - 1;
      if (sure < 1) continue;
      OLAYLAR.push({
        satir,
        alt: true, // satırın en altındaki ayrı şeritte durur
        siradaki: false, // üstteki "Sıradakiler" şeridinde gösterme
        yazi: `Çalışma: ${sure} gün → ${sonra.ad} (${tarih(sonra.n).slice(0, 4)})${sonra.tahmini ? " (tahmini)" : ""}`,
        basla: tarih(once.n + 1),
        bitis: tarih(sonra.n - 1),
        stil: sonra.tahmini ? "kesikli" : "acik",
        not: `${once.ad} (${tarih(once.n).slice(0, 4)}) ile ${sonra.ad} (${tarih(sonra.n).slice(0, 4)}) arası.`,
      });
    }
  }
})();
