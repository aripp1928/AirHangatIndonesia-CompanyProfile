/**
 * Default ringan untuk adapter Supabase (tanpa katalog 273 produk).
 * Dipakai sebagai fallback bila baris settings/pages di Postgres belum ada,
 * sehingga bundle produksi tidak perlu mengunduh seed katalog demo.
 * File ini dihasilkan dari seedContent (settings, hero, about).
 */
export const defaultSettings = {
  "siteName": "Air Hangat Indonesia",
  "legalName": "PT Air Hangat Indonesia",
  "tagline": "Warmly Freshly",
  "description": "Pusat solusi water heater, filter air, dan energi surya terpercaya di Indonesia — lengkap dengan konsultasi, instalasi, dan layanan purna jual.",
  "foundedYear": "2014",
  "phone": "+62 811 178 047",
  "whatsapp": "62811178047",
  "landline": "(021) 80477056",
  "email": "airhangatindonesia@gmail.com",
  "address": "Grand Cibubur Country, Blok RFP 6 No. 7, Cikeas Udik, Gunung Putri, Bogor, Jawa Barat 16966",
  "mapsUrl": "https://maps.app.goo.gl/y9Mn31SMs9nPiboB8",
  "hours": "Call center 24 jam · Kantor Senin–Sabtu, 08.00–17.00 WIB",
  "announcement": "Konsultasi & survei lokasi gratis untuk pemasangan di seluruh Indonesia.",
  "theme": "magenta",
  "seo": {
    "title": "Air Hangat Indonesia — Solusi Air Hangat & Energi Bersih",
    "description": "PT Air Hangat Indonesia — pusat water heater, filter air, panel surya, dan layanan instalasi profesional. Temukan solusi air hangat hemat energi untuk hunian dan bisnis Anda.",
    "keywords": "water heater, solar water heater, heat pump, filter air, panel surya, air hangat indonesia",
    "siteUrl": "https://aripp1928.github.io/AirHangatIndonesia-CompanyProfile",
    "ogImage": "/images/hero/hero-3.webp",
    "twitterHandle": "",
    "googleSiteVerification": "",
    "allowIndexing": true
  },
  "socials": {
    "instagram": "https://www.instagram.com/airhangatindonesia/",
    "facebook": "https://www.facebook.com/airhangatindonesia/",
    "tiktok": "https://www.tiktok.com/@airhangatindonesia/"
  },
  "marketplaces": [
    {
      "name": "Shopee",
      "href": "https://shopee.co.id/airhangatindonesia",
      "icon": "/images/marketplace/shopee.png"
    },
    {
      "name": "Tokopedia",
      "href": "https://www.tokopedia.com/airhangatindonesia",
      "icon": "/images/marketplace/tokopedia.png"
    },
    {
      "name": "Lazada",
      "href": "https://www.lazada.co.id/shop/airhangatindonesia",
      "icon": "/images/marketplace/lazada.png"
    },
    {
      "name": "Blibli",
      "href": "https://www.blibli.com/merchant/airhangatindonesia/AIA-70084",
      "icon": "/images/marketplace/blibli.png"
    },
    {
      "name": "Bukalapak",
      "href": "https://www.bukalapak.com/u/airhangatindonesia_31837",
      "icon": "/images/marketplace/bukalapak.png"
    }
  ]
};

export const defaultHero = {
  "eyebrow": "Solusi air hangat & energi bersih",
  "title": "Kehangatan yang bekerja,",
  "titleAccent": "tanpa henti.",
  "description": "Dari rumah tinggal hingga proyek komersial, kami menghadirkan water heater, filter air, dan panel surya dari merek terpercaya — lengkap dengan instalasi dan layanan purna jual.",
  "primaryLabel": "Jelajahi Solusi",
  "primaryHref": "/produk",
  "secondaryLabel": "Konsultasi Gratis",
  "secondaryHref": "/kontak",
  "image": "/images/catalog/elterra-10-gcb.webp",
  "imageCaption": "Elterra 10 GCB",
  "badgeTitle": "Hemat energi hingga 35%",
  "badgeText": "Teknologi pemanas modern yang lebih efisien.",
  "floatTitle": "Instalasi Profesional",
  "floatText": "Teknisi berpengalaman & bergaransi.",
  "stats": [
    {
      "value": "12+",
      "label": "Merek resmi"
    },
    {
      "value": "5.000+",
      "label": "Pelanggan puas"
    },
    {
      "value": "24/7",
      "label": "Dukungan teknis"
    }
  ]
};

export const defaultAbout = {
  "eyebrow": "Tentang Air Hangat Indonesia",
  "title": "Bukan sekadar menjual unit.",
  "titleAccent": "Kami menghadirkan kenyamanan.",
  "intro": "Sejak 2014, PT Air Hangat Indonesia membantu keluarga dan pelaku usaha menikmati air hangat yang aman, hemat energi, dan selalu tersedia.",
  "body": "Berawal dari satu keyakinan sederhana — bahwa air hangat adalah kebutuhan dasar yang mendatangkan kenyamanan — kami tumbuh menjadi mitra terpercaya bagi ribuan rumah, hotel, apartemen, rumah sakit, hingga proyek perumahan di seluruh Indonesia.\n\nKami tidak berhenti pada penjualan unit. Tim kami mendampingi Anda sejak konsultasi, pemilihan kapasitas, survei lokasi, instalasi oleh teknisi ahli, hingga perawatan berkala dan klaim garansi.",
  "vision": "Menjadi perusahaan penyedia produk pemanas air, pembangkit listrik ramah lingkungan, dan filter air paling lengkap di Indonesia dengan layanan yang mengedepankan kehangatan hubungan serta pengalaman yang segar bagi setiap pelanggan.",
  "missions": [
    "Menyediakan produk terbaik melalui semua channel penjualan, retail, maupun distribusi proyek.",
    "Membangun jaringan layanan purna jual yang cepat, transparan, dan menjangkau seluruh wilayah Indonesia.",
    "Menghadirkan solusi hemat energi yang membantu pelanggan menekan biaya listrik sekaligus menjaga kelestarian lingkungan."
  ],
  "imageMain": "/images/about/install-solahart.webp",
  "imageSecondary": "/images/about/install-handal.webp",
  "values": [
    {
      "icon": "layers",
      "title": "Terlengkap",
      "text": "Sebelas merek water heater, filter air, dan panel surya dalam satu tempat."
    },
    {
      "icon": "wrench",
      "title": "Teknisi Ahli",
      "text": "Instalasi dan servis ditangani teknisi terlatih dengan standar keselamatan."
    },
    {
      "icon": "shield",
      "title": "Garansi Resmi",
      "text": "Setiap unit yang kami distribusikan dilindungi garansi resmi merek."
    },
    {
      "icon": "headset",
      "title": "Layanan 24 Jam",
      "text": "Tim support siap membantu kebutuhan darurat Anda kapan pun dibutuhkan."
    }
  ],
  "stats": [
    {
      "value": "12+",
      "label": "Tahun pengalaman"
    },
    {
      "value": "5.000+",
      "label": "Pelanggan setia"
    },
    {
      "value": "1.500+",
      "label": "Proyek terpasang"
    },
    {
      "value": "250+",
      "label": "Model & tipe"
    }
  ]
};
