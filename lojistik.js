// İskenderiye lojistikçileri – deniz yolu konteyner (FCL) İskenderiye → Selanik (Yunanistan).
// Kaynak: firmaların kendi siteleri, İskenderiye Denizcilik Odası (acs.org.eg), rehberler – Kasım 2026 araştırması.
// type: "hat" = gemi hattı acentesi (doğrudan navlun) · "forwarder" = nakliye organizatörü (kapıdan kapıya, gümrük dahil)
// Hepsi İskenderiye merkezinde (Sultan Hussein Cd. / Azarita / Bab Sharq / Raml) – yürüme mesafesinde kümelenmiş.
window.LOGISTICS = [
  // ---------------- GEMİ HATLARI ----------------
  { id: "lj-cmacgm", type: "hat", region: "iskenderiye", official: true, star: true,
    name: "CMA CGM Egypt – İskenderiye acentesi", lat: 31.1995, lng: 29.9045,
    address: "55 Sultan Hussein St., 1. kat, El Azarita, Alexandria",
    mapQuery: "CMA CGM Egypt, 55 Sultan Hussein St, Alexandria",
    phones: ["+20 3 484 0170 (resmi site)", "+20 3 485 8943 (resmi site)"], emails: [],
    website: "https://www.cma-cgm.com/local/egypt/offices-contacts",
    does: "Gemi hattı. EGAL servisi: İskenderiye → Pire → SELANİK haftalık DOĞRUDAN sefer.",
    routes: "Selanik: doğrudan, haftalık",
    note: "Selanik için en net seçenek. Rezervasyon genelde bir forwarder üzerinden yapılır; doğrudan da fiyat isteyebilirsin." },
  { id: "lj-arkas", type: "hat", region: "iskenderiye", official: true, star: true,
    mail: {
      subject: "Freight quotation request – Alexandria to Thessaloniki, 20' DV (copper wire rod)",
      body: `Dear Arkas Egypt team,

We are Valmeto Domestic and Foreign Trade Ltd. (Valmeto İç ve Dış Ticaret Limited Şirketi), a trading company based in Türkiye. We are planning regular container shipments of copper wire rod from Egypt to our customers in Kosovo and North Macedonia, via the port of Thessaloniki.

Could you please advise:

1. Do you have a direct service (without transshipment) from Alexandria to Thessaloniki? If yes, please quote for 20' DV: ocean freight, THC at Alexandria, B/L fees, transit time, sailing frequency and free time at destination.
2. If there is no direct service, please quote your best transshipment option to Thessaloniki with the same details.
3. Which other Balkan ports do you serve directly from Alexandria or Damietta (e.g. Durres, Bar, Koper, Burgas)? A quote for Alexandria → Durres would also be helpful.

I will be in Alexandria soon and, depending on your offer, I would be glad to visit your office to discuss the details.

Thank you in advance for your reply.

Best regards,`
    },
    name: "Arkas Egypt (Türk Arkas grubu)", lat: 31.2015, lng: 29.9005,
    address: "3 Youssef Addah St., El Messalah, Raml İstasyonu, Alexandria",
    mapQuery: "Arkas Egypt, 3 Youssef Addah Street, Raml Station, Alexandria",
    phones: ["+20 3 486 0500 (resmi site)"], emails: ["info@arkas-egypt.com"],
    website: "https://arkasline.com.tr/en/country/egypt/",
    does: "Türk denizcilik grubu Arkas'ın Mısır şirketi: gemi acenteliği, konteyner hattı, lojistik. Türkiye bağlantılı seferler; Selanik için sefer ve aktarma seçeneklerini sor.",
    routes: "Türkiye limanları üzerinden aktarma seçenekleri sorulmalı",
    note: "Türk grubu – Türkçe konuşulabilir. Kasım 2026'da İskenderun–İskenderiye seferi kaydı var." },
  { id: "lj-msc", type: "hat", region: "iskenderiye", official: false,
    name: "MSC Egypt – İskenderiye", lat: 31.1996, lng: 29.9047,
    address: "55 Sultan Hussein St., El Shalalat, Alexandria",
    mapQuery: "Mediterranean Shipping Company MSC Egypt, 55 Sultan Hussein St, Alexandria",
    phones: ["+20 3 488 4000 (Denizcilik Odası kaydı)"], emails: ["EG195-msc.egypt@msc.com"],
    website: "https://www.acs.org.eg/members/mediterranean-shipping-company-egypt-msc/",
    does: "Gemi hattı. Hellenic/Odyssey servisleri Selanik ve İskenderiye'ye uğruyor (haftalık detay sorulmalı).",
    routes: "Selanik: servis var, aktarma/sefer sıklığını sor",
    note: "Telefon ve e-posta rehber/oda kaydından; resmi MSC Mısır sayfasında doğrulanamadı." },
  { id: "lj-maersk", type: "hat", region: "iskenderiye", official: true,
    name: "Maersk Egypt Shipping Agency – İskenderiye", lat: 31.1985, lng: 29.9095,
    address: "5 Victor Bassily St., 2. kat, Bab Sharq, Alexandria",
    mapQuery: "Maersk Egypt, 5 Victor Bassily Street, Bab Sharq, Alexandria",
    phones: [], emails: [],
    website: "https://www.maersk.com/local-information/europe/egypt",
    does: "Gemi hattı. Selanik varışta 20' ithalat ücreti €175 (Ekim 2026'dan itibaren).",
    routes: "Selanik: aktarma seçenekleri", note: "Telefon resmi sayfada görünmedi; ofise uğra veya online teklif al." },

  // ---------------- FORWARDER (nakliye organizatörü) ----------------
  { id: "lj-portlink", type: "forwarder", region: "iskenderiye", official: true, star: true,
    name: "Port Link Shipping & Logistics", lat: 31.1992, lng: 29.9055,
    address: "Al-Khair Tower, 4. kat, Ofis 6 – 12 Bin Al-Sayegh St. (Sultan Hussein Cd. yan sokağı), Alexandria",
    mapQuery: "Port Link Shipping and Logistics, Al Khair Tower, Sultan Hussein Street, Alexandria",
    phones: ["+20 100 340 0944 (resmi site – WhatsApp)", "+20 111 991 4917 (resmi site – WhatsApp)", "+20 3 485 5675 (resmi site)"], emails: ["info@portlink-shipping.com"],
    website: "https://www.portlink-shipping.com/",
    does: "Deniz navlunu, gümrükleme, kara taşıması – kapıdan limana. WhatsApp'tan hızlı fiyat alınabilir.",
    routes: "Tüm hatlarla çalışır (forwarder)", note: "İki WhatsApp hattı – ilk fiyatı buradan iste." },
  { id: "lj-falcon", type: "forwarder", region: "iskenderiye", official: true, star: true,
    name: "Falcon Freight Group", lat: 31.1990, lng: 29.9060,
    address: "12 Nouh Efendi St., El Sultan Hussein, Alexandria",
    mapQuery: "Falcon Freight Group, 12 Nouh Efendi Street, Alexandria",
    phones: ["+20 3 483 3655 (resmi site)", "+20 3 483 3567 (rehber)"], emails: ["dry.dept@falconfg.com", "info@falconfg.com"],
    website: "https://www.falconfg.com/",
    does: "Deniz yolu forwarder; kuru yük (dry) ve soğutmalı yük için ayrı departman. Pazar–Perşembe 09:00–17:00.",
    routes: "Tüm hatlarla çalışır", note: "Bakır kuru yük → dry.dept@falconfg.com." },
  { id: "lj-tmt", type: "forwarder", region: "iskenderiye", official: true,
    name: "Transmisr Transportation & Trading (TMT)", lat: 31.1982, lng: 29.9110,
    address: "24 Bany El Abbas St., Bab Sharq, Alexandria",
    mapQuery: "Transmisr Transportation and Trading, 24 Bany El Abbas Street, Bab Sharq, Alexandria",
    phones: ["+20 111 180 8004 (resmi site, cep – WhatsApp dene)", "+20 3 486 5147 (resmi site)"], emails: ["info@tmtegypt.net"],
    website: "https://tmtegypt.net/",
    does: "Onlarca yıllık İskenderiye lojistik şirketi: gümrükleme, freight forwarding, gemi hizmetleri, kara taşıması.",
    routes: "Tüm hatlarla çalışır", note: "" },
  { id: "lj-intership", type: "forwarder", region: "iskenderiye", official: true,
    name: "Intership Egypt – İskenderiye şubesi", lat: 31.1980, lng: 29.9112,
    address: "8 Bani El-Abbas St., Alexandria (merkez Port Said)",
    mapQuery: "Intership Egypt, 8 Bani El Abbas Street, Alexandria",
    phones: ["+20 3 487 0837 (resmi site)"], emails: ["main@intershipegypt.com"],
    website: "https://www.intershipegypt.com/home/freight-forwarding/",
    does: "Freight forwarding; İskenderiye, Port Said, Sokhna, Damietta ofisleri.",
    routes: "Tüm hatlarla çalışır", note: "Sitede bir WhatsApp operasyon hattı var (numara aramada görünmedi)." },
  { id: "lj-efs", type: "forwarder", region: "iskenderiye", official: true,
    name: "Egyptian Freight Services (EFS)", lat: 31.1930, lng: 29.9280,
    address: "5 Hafez Ibrahim St., Wabour El-Mayah (Ahmed Zewail Meydanı), Alexandria",
    mapQuery: "Egyptian Freight Services, 5 Hafez Ibrahim Street, Alexandria",
    phones: ["+20 3 426 7263 (resmi site – WhatsApp kayıtlı)"], emails: ["info@efsegypt.net"],
    website: "https://efsegypt.net/",
    does: "2002'den beri deniz/hava navlunu, depolama, gümrükleme. Cuma kapalı.",
    routes: "Tüm hatlarla çalışır", note: "WhatsApp numarası gümrük platformu kaydından (sabit hat WhatsApp Business)." },
  { id: "lj-cfs", type: "forwarder", region: "iskenderiye", official: false,
    name: "CFS Egypt", lat: 31.1984, lng: 29.9100,
    address: "Shahid Galal El-Desouky St., Bab Sharq, Alexandria",
    mapQuery: "CFS Egypt, Bab Sharq, Alexandria",
    phones: ["+20 3 420 6223 (rehber – WhatsApp)"], emails: [],
    website: "https://www.gomruky.com/brokers/40ec907f-63f5-462a-a645-768fc6c15769",
    does: "2004'ten beri FCL konteyner gümrükleme, parsiyel (groupage), Ro-Ro.",
    routes: "Tüm hatlarla çalışır", note: "Bilgiler gümrük platformu kaydından." },
  { id: "lj-bsl", type: "forwarder", region: "iskenderiye", official: false,
    name: "BSL Group", lat: 31.1988, lng: 29.9090,
    address: "El Horreya St., Bab Sharq, Alexandria",
    mapQuery: "BSL Group, El Horreya Street, Bab Sharq, Alexandria",
    phones: ["+20 3 481 6316 (rehber – WhatsApp)"], emails: [],
    website: "https://www.gomruky.com/brokers/118e64ed-9b40-42b5-b712-ce5850818baa",
    does: "2012'den beri gümrükleme, deniz navlunu, lojistik belgeler.",
    routes: "Tüm hatlarla çalışır", note: "Bilgiler gümrük platformu kaydından." },
  { id: "lj-sssc", type: "forwarder", region: "iskenderiye", official: true,
    name: "Star Shine Shipping (SSSC)", lat: 31.1986, lng: 29.9105,
    address: "Merkez: 116 El Horreya Road, El Watania Tower, 11. kat, Daire 1001 · Saha/ofis: Amreya, çöl yolu 25. km, Al Mostamara girişi – Alexandria",
    mapQuery: "El Watania Tower, 116 El Horreya Road, Alexandria",
    phones: ["+20 3 484 7172 (resmi site)"], emails: ["info@sssc-eg.com"],
    website: "https://www.sssc-eg.com/",
    does: "Deniz navlunu (FCL, dünya geneli hat ağı), freight forwarding ve kara taşıması (limandan sahaya). 7/24 çalışıyor; sahada dolu ağır konteyner için 45 tonluk Kalmar forkliftler var.",
    routes: "Selanik: yapabildiklerini WhatsApp'tan teyit ettiler (Kasım 2026); fiyat, sefer ve süre ekipten bekleniyor",
    note: "WhatsApp'tan cevap verdi (otomatik asistan gibi): ekibine bağladı, ziyarete davet etti. Asıl teklif ekipten gelecek – sorumlu kişinin adını ve doğrudan numarasını iste." },
  { id: "lj-ufs", type: "forwarder", region: "iskenderiye", official: true,
    name: "United For Freight Services (UFS)", lat: 31.2000, lng: 29.9120,
    address: "Bina 8, El Nasr St., Ofis 401, Alexandria",
    mapQuery: "United For Freight Services, El Nasr Street, Alexandria",
    phones: ["+20 3 480 3064 (resmi site)", "+20 3 480 3061 (resmi site)"], emails: [],
    website: "https://www.ufsegy.com/",
    does: "Freight forwarding ve gümrükleme.", routes: "Tüm hatlarla çalışır", note: "" }
];

// Navlun bilgisi (tahmini – kesin fiyat için teklif al)
window.FREIGHT_INFO = {
  date: "26.11.2026",
  lanes: [
    { lane: "İskenderiye → Selanik (Yunanistan)", service: "CMA CGM EGAL – haftalık doğrudan (İskenderiye–Pire–Selanik)", transit: "~2–4 gün",
      price: "Bu hatta güncel yayınlanmış fiyat yok. Tek doğrudan veri: Agora Freight 1.532 $ / 20' (Kasım 2024, eski). Kaba tahmin: navlun ~500–1.600 $ + çıkış/varış masrafları + ağır yük ek ücreti → her şey dahil ~1.200–2.500 $ / 20'. Kesin fiyat için teklif al.",
      extra: "Selanik varış (Maersk 20' ithalat ücreti): €175. Selanik → Kosova (Priştine) kamyonla ~1 gün." }
  ],
  copper: [
    "Bakır yoğun yüktür: 20' konteyner yeterli (40' gereksiz). Konteyner başına genelde 20–25 ton yüklenir; Mısır'da karayolu dingil sınırı ve hattın ağırlık limiti teklif sırasında sorulmalı.",
    "Ağır yük ek ücreti: hatlar 20' konteynerde brüt ~20–25 tonun üstü için 200–400 $ ek ücret alabiliyor – teklifte 'heavy weight surcharge' sor.",
    "Filmaşin/tel kangalları palet üzerinde, konteynere sabitlenmiş (lashing) olmalı; kangal ağırlığı ve palet sayısını forwarder'a bildir.",
    "İhracat evrakı: ticari fatura, paket listesi, konşimento (B/L), menşe belgesi (Türkiye için EUR.1). Bakır ürünlerinde Mısır ihracat izni/kısıtı olup olmadığını forwarder'a da sor."
  ]
};
