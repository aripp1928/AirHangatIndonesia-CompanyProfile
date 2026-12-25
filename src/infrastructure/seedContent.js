/**
 * Initial content for the AHI company profile & CMS.
 * Product catalog imported from https://airhangatindonesia.com (see importedCatalog.js);
 * the remaining collections below are editable seed data for the local CMS demo build.
 */
import { importedProducts, importedMediaAssets } from './importedCatalog.js';

const baseSeed = {
  "schemaVersion": 5,
  "settings": {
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
  },
  "hero": {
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
  },
  "about": {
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
  },
  "categories": [
    {
      "id": "cat-solar",
      "slug": "solar-water-heater",
      "name": "Solar Water Heater",
      "tagline": "Manfaatkan energi matahari sepanjang tahun.",
      "description": "Pemanas air tenaga matahari yang memangkas tagihan listrik hingga 70% dan tetap bekerja optimal di iklim tropis.",
      "image": "/images/catalog/solar-water-heater.webp",
      "tone": "sun",
      "featured": true
    },
    {
      "id": "cat-electric",
      "slug": "electric-water-heater",
      "name": "Electric Water Heater",
      "tagline": "Praktis, senyap, dan siap kapan saja.",
      "description": "Pilihan favorit untuk hunian modern dengan instalasi fleksibel dan suhu yang dapat diatur presisi.",
      "image": "/images/catalog/elterra-10-gcb.webp",
      "tone": "aqua",
      "featured": true
    },
    {
      "id": "cat-gas",
      "slug": "gas-water-heater",
      "name": "Gas Water Heater",
      "tagline": "Air hangat tanpa batas untuk keluarga.",
      "description": "Aliran air hangat kontinu untuk pemakaian bersamaan dengan efisiensi bahan bakar yang unggul.",
      "image": "/images/catalog/gas-water-heater.webp",
      "tone": "sage",
      "featured": true
    },
    {
      "id": "cat-heatpump",
      "slug": "heat-pump-water-heater",
      "name": "Heat Pump",
      "tagline": "Efisiensi tinggi untuk skala besar.",
      "description": "Solusi ramah energi untuk hotel, apartemen, spa, dan kolam renang dengan penghematan listrik signifikan.",
      "image": "/images/catalog/heat-pump-water-heater.webp",
      "tone": "sky",
      "featured": true
    },
    {
      "id": "cat-filter",
      "slug": "filter-air",
      "name": "Filter Air",
      "tagline": "Air bersih untuk seluruh keluarga.",
      "description": "Sistem penyaringan air untuk kebutuhan rumah tangga hingga industri dengan hasil yang lebih jernih dan sehat.",
      "image": "/images/catalog/filter-air.webp",
      "tone": "stone",
      "featured": true
    },
    {
      "id": "cat-solarpanel",
      "slug": "panel-surya",
      "name": "Panel Surya",
      "tagline": "Listrik bersih dari atap Anda sendiri.",
      "description": "Modul surya berkualitas tinggi dengan garansi performa untuk rumah, bisnis, dan proyek komersial.",
      "image": "/images/catalog/panel-surya.webp",
      "tone": "clay",
      "featured": true
    },
    {
      "id": "cat-accessories",
      "slug": "aksesoris",
      "name": "Aksesoris",
      "tagline": "Pendukung instalasi yang presisi.",
      "description": "Pompa, katup, fitting, dan komponen pendukung untuk instalasi yang rapi, aman, dan tahan lama.",
      "image": "/images/catalog/aksesoris.webp",
      "tone": "rose",
      "featured": true
    },
    {
      "id": "cat-kompor",
      "slug": "kompor-tanam",
      "name": "Kompor Tanam",
      "tagline": "Masak presisi dengan tampilan dapur yang rapi.",
      "description": "Kompor tanam gas dan induksi dari merek terpercaya untuk dapur modern — api presisi, mudah dibersihkan, dan terpasang rapi di meja dapur Anda.",
      "image": "/images/catalog/imported/rinnai-dryer-gas-rdt-62-ind-w.webp",
      "tone": "clay",
      "featured": true
    },
    {
      "id": "cat-hood",
      "slug": "pengisap-asap",
      "name": "Pengisap Asap",
      "tagline": "Dapur bersih, udara tetap segar.",
      "description": "Cooker hood dan pengisap asap dengan daya hisap kuat dan suara senyap untuk menjaga dapur tetap nyaman dan bebas bau masakan.",
      "image": "/images/catalog/imported/rinnai-slim-cooker-hood-rh-529b.webp",
      "tone": "stone",
      "featured": true
    }
  ],
  "brands": [
    {
      "id": "brand-elterra",
      "slug": "elterra",
      "name": "Elterra",
      "tagline": "Water heater gas & listrik andalan",
      "logo": "/images/brands/elterra.png"
    },
    {
      "id": "brand-atlantic",
      "slug": "atlantic",
      "name": "Atlantic",
      "tagline": "Teknologi pemanas asal Prancis",
      "logo": "/images/brands/atlantic.png"
    },
    {
      "id": "brand-handal",
      "slug": "handal",
      "name": "Handal",
      "tagline": "Solusi air hangat keluarga Indonesia",
      "logo": "/images/brands/handal.webp"
    },
    {
      "id": "brand-solahart",
      "slug": "solahart",
      "name": "Solahart",
      "tagline": "Pelopor solar water heater",
      "logo": "/images/brands/solahart.webp"
    },
    {
      "id": "brand-ariston",
      "slug": "ariston",
      "name": "Ariston",
      "tagline": "Kenyamanan hangat kelas dunia",
      "logo": "/images/brands/ariston.webp"
    },
    {
      "id": "brand-rinnai",
      "slug": "rinnai",
      "name": "Rinnai",
      "tagline": "Presisi Jepang untuk dapur & air",
      "logo": "/images/brands/rinnai.webp"
    },
    {
      "id": "brand-daalderop",
      "slug": "daalderop",
      "name": "Daalderop",
      "tagline": "Tabung tembaga murni 99,9%",
      "logo": "/images/brands/daalderop.png"
    },
    {
      "id": "brand-wika",
      "slug": "wika",
      "name": "Wika",
      "tagline": "Karya anak bangsa, kualitas global",
      "logo": "/images/brands/wika.png"
    },
    {
      "id": "brand-solterra",
      "slug": "solterra",
      "name": "Solterra",
      "tagline": "Energi surya untuk masa depan",
      "logo": "/images/brands/solterra.webp"
    },
    {
      "id": "brand-nanotec",
      "slug": "nanotec",
      "name": "Nanotec",
      "tagline": "Air lebih bersih, hidup lebih sehat",
      "logo": "/images/brands/nanotec.webp"
    }
  ],
  "services": [
    {
      "id": "svc-konsultasi",
      "icon": "chat",
      "title": "Konsultasi & Desain Sistem",
      "summary": "Bingung memilih tipe dan kapasitas? Kami bantu memetakan kebutuhan air hangat Anda, gratis.",
      "details": "Tim kami menghitung kebutuhan liter, jumlah titik air, kondisi daya listrik, hingga potensi penghematan energi. Hasilnya berupa rekomendasi sistem yang paling sesuai untuk rumah, hotel, atau proyek Anda.",
      "features": [
        "Analisis kebutuhan air hangat",
        "Rekomendasi tipe & kapasitas",
        "Estimasi penghematan energi"
      ],
      "status": "published"
    },
    {
      "id": "svc-retail-proyek",
      "icon": "store",
      "title": "Retail & Proyek Komersial",
      "summary": "Pembelian satuan untuk rumah maupun pengadaan dalam jumlah besar untuk proyek dan institusi.",
      "details": "Kami melayani penjualan ritel melalui toko offline dan marketplace, sekaligus pengadaan proyek untuk hotel, apartemen, rumah sakit, sekolah, dan pengembang perumahan dengan skema penawaran khusus.",
      "features": [
        "Penawaran volume khusus",
        "Dukungan dokumen pengadaan",
        "Jadwal pengiriman bertahap"
      ],
      "status": "published"
    },
    {
      "id": "svc-instalasi",
      "icon": "wrench",
      "title": "Instalasi Profesional",
      "summary": "Pemasangan rapi dan aman oleh teknisi berpengalaman, termasuk survei lokasi sebelum pemasangan.",
      "details": "Teknisi bersertifikat kami menangani instalasi water heater listrik, gas, solar, heat pump, filter air, hingga panel surya. Setiap pemasangan diuji kebocoran, tekanan, dan fungsi pengaman sebelum serah terima.",
      "features": [
        "Survei lokasi & pengecekan struktur",
        "Instalasi sesuai standar keselamatan",
        "Uji fungsi & serah terima"
      ],
      "status": "published"
    },
    {
      "id": "svc-servis",
      "icon": "refresh",
      "title": "Servis & Perawatan Berkala",
      "summary": "Perawatan rutin dan perbaikan segala merek untuk menjaga performa serta memperpanjang usia unit.",
      "details": "Layanan flushing tangki, penggantian anoda magnesium, pengecekan elemen pemanas, hingga perbaikan kebocoran. Kami melayani semua merek water heater yang kami distribusikan dan banyak merek lainnya.",
      "features": [
        "Flushing & pembersihan kerak",
        "Ganti anoda & sparepart original",
        "Kunjungan servis terjadwal"
      ],
      "status": "published"
    },
    {
      "id": "svc-garansi",
      "icon": "shield",
      "title": "Garansi & Purna Jual",
      "summary": "Pengajuan klaim garansi yang transparan dengan pendampingan penuh sampai unit kembali normal.",
      "details": "Setiap unit bergaransi resmi merek. Kami membantu proses klaim, menyediakan sparepart asli, dan memberi pinjaman unit untuk kasus tertentu sesuai ketentuan yang berlaku.",
      "features": [
        "Garansi resmi setiap merek",
        "Sparepart original",
        "Pendampingan klaim mudah"
      ],
      "status": "draft",
      "submittedForReview": true,
      "createdBy": "usr-admin",
      "updatedBy": "usr-admin"
    },
    {
      "id": "svc-support",
      "icon": "headset",
      "title": "Dukungan Teknis 24/7",
      "summary": "Butuh bantuan mendesak? Tim customer care dan teknisi on-call kami siap dihubungi kapan saja.",
      "details": "Hubungi call center atau WhatsApp kami untuk troubleshooting cepat. Untuk kasus mendesak di wilayah layanan utama, tim teknis dapat dijadwalkan melakukan kunjungan darurat.",
      "features": [
        "Hotline 24 jam",
        "Troubleshooting via WhatsApp",
        "Kunjungan darurat area tertentu"
      ],
      "status": "scheduled",
      "publishAt": "2027-01-05T09:00:00.000Z",
      "createdBy": "usr-admin",
      "updatedBy": "usr-admin"
    }
  ],
  "testimonials": [
    {
      "id": "tst-budi",
      "name": "Budi Santoso",
      "role": "Pemilik Rumah",
      "location": "Jakarta Selatan",
      "quote": "Sejak pakai solar water heater, tagihan listrik kami turun cukup terasa. Instalasinya rapi dan timnya menjelaskan semuanya dengan sabar.",
      "rating": 5,
      "product": "Handal Prime 151",
      "tone": "sun",
      "status": "published"
    },
    {
      "id": "tst-rina",
      "name": "Rina Wijaya",
      "role": "General Manager Hotel",
      "location": "Bandung",
      "quote": "Untuk 48 kamar, sistem heat pump dari AHI jauh lebih efisien dari perkiraan kami. Dukungan teknisnya juga responsif saat dibutuhkan.",
      "rating": 5,
      "product": "Heat Pump Komersial",
      "tone": "aqua",
      "status": "published"
    },
    {
      "id": "tst-andi",
      "name": "Andi Pratama",
      "role": "Kontraktor Proyek",
      "location": "Surabaya",
      "quote": "Pengadaan 120 unit untuk proyek perumahan selesai tepat waktu. Dokumentasi dan koordinasi lapangan dari tim proyek AHI sangat membantu.",
      "rating": 5,
      "product": "Elterra 10 GCB",
      "tone": "sage",
      "status": "published"
    },
    {
      "id": "tst-maya",
      "name": "Maya Kartika",
      "role": "Arsitek Interior",
      "location": "Yogyakarta",
      "quote": "Saya merekomendasikan AHI ke klien karena pilihan mereknya lengkap. Mereka membantu menyesuaikan unit dengan konsep ruang tanpa mengorbankan estetika.",
      "rating": 5,
      "product": "Elterra HE-15 GCI",
      "tone": "rose",
      "status": "draft",
      "submittedForReview": true,
      "createdBy": "usr-admin",
      "updatedBy": "usr-admin"
    }
  ],
  "articles": [
    {
      "id": "art-panel-surya-water-heater",
      "slug": "cara-mengintegrasikan-panel-surya-dengan-water-heater",
      "title": "Cara Mengintegrasikan Panel Surya dengan Water Heater",
      "category": "Energi Surya",
      "excerpt": "Kombinasi panel surya dan water heater dapat menekan tagihan listrik sekaligus mengurangi jejak karbon rumah Anda. Begini cara merancangnya.",
      "content": "Menggabungkan panel surya dengan water heater adalah salah satu investasi paling masuk akal untuk rumah modern di Indonesia. Sinar matahari yang melimpah sepanjang tahun dapat dimanfaatkan untuk menghasilkan listrik yang menjaga air tetap hangat, bahkan saat cuaca mendung.\n\nLangkah pertama adalah menghitung kebutuhan energi harian water heater. Unit listrik 350 watt yang bekerja sekitar dua jam sehari membutuhkan kurang lebih 0,7 kWh. Dengan sistem panel surya 1 kWp, kebutuhan tersebut dapat dipenuhi sekaligus menyuplai peralatan lain di rumah.\n\nSelanjutnya, tentukan apakah sistem akan off-grid, on-grid, atau hybrid. Untuk daerah dengan pasokan listrik stabil, sistem on-grid dengan inverter modern biasanya paling ekonomis. Kelebihan produksi listrik dapat diekspor ke jaringan PLN sesuai skema yang berlaku.\n\nJangan lupa mempertimbangkan tata letak atap dan arah hadap panel. Di Indonesia, panel sebaiknya menghadap utara atau selatan dengan kemiringan sekitar 10–15 derajat agar produksi energi optimal sepanjang tahun.\n\nTerakhir, libatkan teknisi berpengalaman untuk merancang sistem proteksi, pentanahan, dan pemantauan konsumsi. Dengan perencanaan yang tepat, investasi ini biasanya kembali dalam 4–6 tahun dan terus memberi penghematan setelahnya.",
      "image": "/images/hero/hero-3.webp",
      "author": "Tim AHI",
      "date": "2026-12-14",
      "readTime": "5 menit",
      "status": "published",
      "featured": true,
      "createdBy": "usr-editor",
      "createdByName": "Editor AHI",
      "updatedBy": "usr-admin"
    },
    {
      "id": "art-heat-pump-komersial",
      "slug": "sistem-sirkulasi-air-panas-heat-pump-komersial",
      "title": "Sistem Sirkulasi Air Panas Heat Pump untuk Efisiensi Bisnis",
      "category": "Solusi Bisnis",
      "excerpt": "Heat pump komersial dengan sistem sirkulasi mampu menghemat energi hingga 60% untuk hotel, apartemen, dan fasilitas kesehatan.",
      "content": "Biaya energi merupakan salah satu komponen operasional terbesar di hotel, apartemen, dan spa. Di sinilah heat pump dengan sistem sirkulasi air panas berperan penting: ia memindahkan panas dari udara sekitar ke air, bukan membakarnya.\n\nKarena hanya membutuhkan listrik untuk menggerakkan kompresor dan pompa, heat pump dapat menghasilkan tiga hingga empat kali lebih banyak energi panas dibandingkan pemanas listrik konvensional. Pada skala komersial, penghematannya menjadi sangat signifikan.\n\nSistem sirkulasi memastikan air hangat selalu tersedia di setiap keran tanpa perlu menunggu. Pipa return membawa air yang mendingin kembali ke tangki untuk dipanaskan ulang, sehingga air tidak terbuang percuma.\n\nAgar performa tetap optimal, perhatikan empat hal: ukuran tangki penyimpanan, isolasi pipa distribusi, penempatan unit pada area dengan sirkulasi udara baik, dan jadwal perawatan berkala untuk evaporator serta filter.\n\nTim proyek AHI dapat membantu melakukan audit kebutuhan air hangat, menghitung payback period, hingga mengawal instalasi dan serah terima. Hubungi kami untuk jadwal konsultasi proyek Anda.",
      "image": "/images/hero/hero-5.webp",
      "author": "Tim AHI",
      "date": "2026-12-09",
      "readTime": "6 menit",
      "status": "published",
      "featured": false,
      "createdBy": "usr-admin",
      "createdByName": "Admin AHI",
      "updatedBy": "usr-admin"
    },
    {
      "id": "art-service-berkala",
      "slug": "jasa-service-berkala-pemanas-air",
      "title": "Jasa Service Berkala: Investasi Kecil, Performa Maksimal",
      "category": "Perawatan",
      "excerpt": "Servis rutin setiap 12 bulan menjaga keamanan, memperpanjang usia pakai, dan memastikan water heater bekerja efisien.",
      "content": "Water heater bekerja setiap hari, sering kali tanpa kita perhatikan. Padahal endapan mineral, kerak, dan penurunan performa anoda dapat membuat unit bekerja lebih keras dan mengonsumsi energi lebih banyak.\n\nServis berkala setiap 12 bulan membantu membersihkan endapan di dasar tangki, memeriksa kondisi elemen pemanas, menguji thermostat dan katup pengaman, serta mengganti anoda magnesium bila sudah terpakai.\n\nSelain menjaga performa, servis rutin juga merupakan syarat penting untuk mempertahankan garansi. Sebagian besar kerusakan besar akibat korosi atau kebocoran sebenarnya dapat dicegah sejak dini.\n\nTim teknisi AHI melayani servis semua merek water heater listrik, gas, dan solar. Kami menggunakan sparepart original serta memberikan laporan kondisi unit setelah kunjungan.",
      "image": "/images/about/install-solahart-2.webp",
      "author": "Tim AHI",
      "date": "2026-12-05",
      "readTime": "4 menit",
      "status": "published",
      "featured": false,
      "createdBy": "usr-editor",
      "createdByName": "Editor AHI",
      "updatedBy": "usr-editor"
    },
    {
      "id": "art-annual-meeting-2025",
      "slug": "annual-meeting-dealer-2025-tiga-penghargaan",
      "title": "AHI Raih Tiga Penghargaan di Annual Meeting Dealer 2025",
      "category": "Perusahaan",
      "excerpt": "Komitmen pada layanan dan pertumbuhan bersama dealer membawa PT Air Hangat Indonesia meraih tiga penghargaan bergengsi tahun ini.",
      "content": "PT Air Hangat Indonesia kembali menorehkan prestasi di ajang Annual Meeting Dealer 2025. Dalam acara yang mempertemukan mitra distribusi dari seluruh Indonesia, AHI menerima tiga penghargaan atas kinerja penjualan, pertumbuhan jaringan, dan kepuasan pelanggan.\n\nPenghargaan ini merupakan hasil kerja keras seluruh tim, teknisi lapangan, serta kepercayaan pelanggan yang telah memilih AHI sebagai mitra kebutuhan air hangat mereka.\n\n“Kami memandang penghargaan ini bukan sebagai garis akhir, melainkan amanah untuk terus meningkatkan kualitas layanan,” ujar manajemen AHI dalam sambutannya.\n\nKe depan, AHI akan memperluas jangkauan layanan purna jual dan menghadirkan lebih banyak pilihan produk hemat energi bagi masyarakat.",
      "image": "/images/posts/annual-meeting-dealer.jpg",
      "author": "Tim AHI",
      "date": "2026-11-28",
      "readTime": "3 menit",
      "status": "published",
      "featured": false,
      "createdBy": "usr-admin",
      "createdByName": "Admin AHI",
      "updatedBy": "usr-admin"
    },
    {
      "id": "art-empat-penghargaan",
      "slug": "dua-merek-andalan-sabet-empat-penghargaan",
      "title": "Dua Merek Andalan AHI Sabet Empat Penghargaan",
      "category": "Perusahaan",
      "excerpt": "Handal dan Elterra kembali mendapat pengakuan nasional berkat inovasi produk dan dukungan jaringan distribusi yang kuat.",
      "content": "Dua merek andalan yang dipasarkan PT Air Hangat Indonesia, Handal dan Elterra, berhasil membawa pulang empat penghargaan sekaligus dalam ajang penghargaan merek tahun ini.\n\nPenghargaan tersebut mencakup kategori inovasi produk hemat energi, pertumbuhan pangsa pasar, serta loyalitas pelanggan. Prestasi ini menegaskan posisi AHI sebagai salah satu distributor terdepan di industri pemanas air nasional.\n\nKeberhasilan ini tidak lepas dari dukungan mitra dealer dan teknisi yang konsisten memberikan pelayanan terbaik di lapangan. AHI akan terus berinvestasi pada pelatihan dan pengembangan layanan purna jual.",
      "image": "/images/posts/empat-penghargaan.jpg",
      "author": "Tim AHI",
      "date": "2026-11-20",
      "readTime": "3 menit",
      "status": "draft",
      "submittedForReview": true,
      "featured": false,
      "createdBy": "usr-editor",
      "createdByName": "Editor AHI",
      "updatedBy": "usr-editor"
    },
    {
      "id": "art-proyek-hunian-modern",
      "slug": "proyek-solar-water-heater-hunian-modern",
      "title": "Proyek Solar Water Heater untuk Hunian Modern di Bogor",
      "category": "Proyek",
      "excerpt": "Studi kasus pemasangan 24 unit solar water heater untuk klaster hunian modern di Bogor, dari survei hingga serah terima.",
      "content": "Klaster hunian modern di Bogor menghadapi tantangan unik: kebutuhan air hangat untuk puluhan keluarga dengan area atap yang bervariasi. Pengembang memercayakan solusi kepada tim proyek AHI.\n\nSetelah survei menyeluruh, tim merekomendasikan sistem solar water heater berkapasitas 150 liter yang dipadukan dengan pemanas listrik back-up. Konfigurasi ini memberi keandalan sepanjang tahun dengan konsumsi listrik minimal.\n\nInstalasi 24 unit diselesaikan dalam tiga minggu tanpa mengganggu progres pekerjaan lain di lapangan. Setiap unit diuji tekanan, kebocoran, dan fungsi pengaman sebelum diserahkan kepada pemilik.\n\nHingga kini, penghuni melaporkan pasokan air hangat yang stabil dengan penghematan listrik yang terasa di setiap tagihan bulanan.",
      "image": "/images/about/install-ariston.webp",
      "author": "Tim Proyek AHI",
      "date": "2026-11-12",
      "readTime": "5 menit",
      "status": "scheduled",
      "publishAt": "2027-01-10T09:00:00.000Z",
      "featured": false,
      "createdBy": "usr-admin",
      "createdByName": "Admin AHI",
      "updatedBy": "usr-admin"
    }
  ],
  "messages": [
    {
      "id": "msg-001",
      "name": "Ayu Lestari",
      "email": "ayu.lestari@email.com",
      "phone": "0812-3456-7890",
      "topic": "Konsultasi Pemasangan",
      "message": "Selamat pagi, saya ingin konsultasi pemasangan water heater listrik untuk rumah dengan 2 kamar mandi di daerah Cibubur. Apakah bisa dijadwalkan survei minggu ini?",
      "date": "2026-12-23T09:42:00",
      "read": false
    },
    {
      "id": "msg-002",
      "name": "Rudi Hartono",
      "email": "rudi@hotelpermata.co.id",
      "phone": "0811-9000-221",
      "topic": "Penawaran Proyek",
      "message": "Kami sedang merenovasi hotel dengan 36 kamar di Bandung dan mencari solusi heat pump untuk air hangat. Mohon informasi spesifikasi dan estimasi investasinya.",
      "date": "2026-12-22T15:18:00",
      "read": false
    },
    {
      "id": "msg-003",
      "name": "Sinta Dewi",
      "email": "sinta.dewi@email.com",
      "phone": "0857-1122-3344",
      "topic": "Servis Water Heater",
      "message": "Water heater Solahart di rumah sudah hampir dua tahun belum diservis. Airnya sekarang kurang panas. Apakah bisa dijadwalkan kunjungan teknisi?",
      "date": "2026-12-20T10:05:00",
      "read": true
    }
  ],
  "comments": [
    {
      "id": "cmt-seed-approved-1",
      "articleId": "art-panel-surya-water-heater",
      "articleSlug": "cara-mengintegrasikan-panel-surya-dengan-water-heater",
      "articleTitle": "Cara Mengintegrasikan Panel Surya dengan Water Heater",
      "authorName": "Dina Prasetyo",
      "authorEmail": "dina.prasetyo@email.com",
      "body": "Penjelasan tentang kemiringan panelnya sangat membantu. Kami sedang merencanakan pemasangan 1 kWp untuk rumah di Tangerang.",
      "status": "approved",
      "createdAt": "2026-12-15T08:20:00.000Z"
    },
    {
      "id": "cmt-seed-approved-2",
      "articleId": "art-heat-pump-komersial",
      "articleSlug": "sistem-sirkulasi-air-panas-heat-pump-komersial",
      "articleTitle": "Sistem Sirkulasi Air Panas Heat Pump untuk Efisiensi Bisnis",
      "authorName": "Fajar Nugroho",
      "authorEmail": "fajar@hotelpermata.co.id",
      "body": "Kami mengelola hotel 36 kamar dan perhitungan payback di artikel ini sesuai dengan angka yang kami terima dari tim AHI.",
      "status": "approved",
      "createdAt": "2026-12-16T10:05:00.000Z"
    },
    {
      "id": "cmt-seed-pending-1",
      "articleId": "art-service-berkala",
      "articleSlug": "jasa-service-berkala-pemanas-air",
      "articleTitle": "Jasa Service Berkala: Investasi Kecil, Performa Maksimal",
      "authorName": "Laila Rahma",
      "authorEmail": "laila.rahma@email.com",
      "body": "Apakah servis berkala bisa dilakukan untuk water heater gas merek lain, atau hanya merek yang didistribusikan AHI?",
      "status": "pending",
      "createdAt": "2026-12-21T13:40:00.000Z"
    },
    {
      "id": "cmt-seed-rejected-1",
      "articleId": "art-annual-meeting-2025",
      "articleSlug": "annual-meeting-dealer-2025-tiga-penghargaan",
      "articleTitle": "AHI Raih Tiga Penghargaan di Annual Meeting Dealer 2025",
      "authorName": "Promo Murah",
      "authorEmail": "promo@spam.example",
      "body": "Kunjungi situs kami untuk penawaran termurah se-Indonesia dengan diskon besar-besaran hari ini juga.",
      "status": "rejected",
      "createdAt": "2026-12-22T02:12:00.000Z"
    }
  ],
  "activityLog": [],
  "mediaAssets": [
    {
      "id": "media-elterra-10",
      "name": "Elterra 10 GCB",
      "url": "/images/catalog/elterra-10-gcb.webp",
      "alt": "Water heater listrik Elterra 10 GCB",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-elterra-15",
      "name": "Elterra 15 GCB",
      "url": "/images/catalog/elterra-15-gcb.webp",
      "alt": "Water heater listrik Elterra 15 GCB",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-elterra-he-15",
      "name": "Elterra HE-15 GCI",
      "url": "/images/catalog/elterra-he-15-gci.webp",
      "alt": "Water heater listrik Elterra HE-15 GCI",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-handal-eco",
      "name": "Handal Eco 151",
      "url": "/images/catalog/handal-eco-151.webp",
      "alt": "Solar water heater Handal Eco 151",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-handal-151",
      "name": "Handal Prime 151",
      "url": "/images/catalog/handal-prime-151.webp",
      "alt": "Solar water heater Handal Prime 151",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-handal-181",
      "name": "Handal Prime 181",
      "url": "/images/catalog/handal-prime-181.webp",
      "alt": "Solar water heater Handal Prime 181",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-handal-182",
      "name": "Handal Prime 182",
      "url": "/images/catalog/handal-prime-182.webp",
      "alt": "Solar water heater Handal Prime 182",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-solar",
      "name": "Solar Water Heater",
      "url": "/images/catalog/solar-water-heater.webp",
      "alt": "Kolektor solar water heater",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-electric",
      "name": "Electric Water Heater",
      "url": "/images/catalog/electric-water-heater.webp",
      "alt": "Electric water heater tanpa latar",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-daalderop-15l",
      "name": "Daalderop Electric 15L",
      "url": "/images/catalog/daalderop-electric-15l.webp",
      "alt": "Water heater listrik horizontal Daalderop Electric 15L",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-gas",
      "name": "Gas Water Heater",
      "url": "/images/catalog/gas-water-heater.webp",
      "alt": "Gas water heater tanpa latar",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-heatpump",
      "name": "Heat Pump",
      "url": "/images/catalog/heat-pump-water-heater.webp",
      "alt": "Sistem heat pump water heater",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-filter",
      "name": "Filter Air",
      "url": "/images/catalog/filter-air.webp",
      "alt": "Sistem filter air rumah",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-panel",
      "name": "Panel Surya",
      "url": "/images/catalog/panel-surya.webp",
      "alt": "Modul panel surya",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-aksesoris",
      "name": "Aksesoris Instalasi",
      "url": "/images/catalog/aksesoris.webp",
      "alt": "Paket aksesoris instalasi water heater",
      "category": "Produk",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-install-solahart",
      "name": "Instalasi Solahart",
      "url": "/images/about/install-solahart.webp",
      "alt": "Teknisi memasang solar water heater Solahart",
      "category": "Proyek & Artikel",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-install-handal",
      "name": "Instalasi Handal",
      "url": "/images/about/install-handal.webp",
      "alt": "Pemasangan solar water heater Handal",
      "category": "Proyek & Artikel",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-install-ariston",
      "name": "Instalasi Ariston",
      "url": "/images/about/install-ariston.webp",
      "alt": "Instalasi water heater oleh teknisi AHI",
      "category": "Proyek & Artikel",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-install-solahart-2",
      "name": "Instalasi Solahart 2",
      "url": "/images/about/install-solahart-2.webp",
      "alt": "Proses instalasi solar water heater",
      "category": "Proyek & Artikel",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-annual-meeting",
      "name": "Annual Meeting Dealer",
      "url": "/images/posts/annual-meeting-dealer.jpg",
      "alt": "Annual meeting dealer AHI 2025",
      "category": "Proyek & Artikel",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-awards",
      "name": "Penghargaan Merek",
      "url": "/images/posts/empat-penghargaan.jpg",
      "alt": "Penghargaan merek andalan AHI",
      "category": "Proyek & Artikel",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-hero-banner",
      "name": "Banner Solahart & Handal",
      "url": "/images/hero/hero-3.webp",
      "alt": "Banner produk solar water heater AHI",
      "category": "Proyek & Artikel",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-hero-products",
      "name": "Banner Koleksi Produk",
      "url": "/images/hero/hero-5.webp",
      "alt": "Banner koleksi water heater AHI",
      "category": "Proyek & Artikel",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-elterra",
      "name": "Logo Elterra",
      "url": "/images/brands/elterra.png",
      "alt": "Logo Elterra",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-handal",
      "name": "Logo Handal",
      "url": "/images/brands/handal.webp",
      "alt": "Logo Handal",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-solahart",
      "name": "Logo Solahart",
      "url": "/images/brands/solahart.webp",
      "alt": "Logo Solahart",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-ariston",
      "name": "Logo Ariston",
      "url": "/images/brands/ariston.webp",
      "alt": "Logo Ariston",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-atlantic",
      "name": "Logo Atlantic",
      "url": "/images/brands/atlantic.png",
      "alt": "Logo Atlantic",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-rinnai",
      "name": "Logo Rinnai",
      "url": "/images/brands/rinnai.webp",
      "alt": "Logo Rinnai",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-daalderop",
      "name": "Logo Daalderop",
      "url": "/images/brands/daalderop.png",
      "alt": "Logo Daalderop",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-wika",
      "name": "Logo Wika",
      "url": "/images/brands/wika.png",
      "alt": "Logo Wika",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-solterra",
      "name": "Logo Solterra",
      "url": "/images/brands/solterra.webp",
      "alt": "Logo Solterra",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-brand-nanotec",
      "name": "Logo Nanotec",
      "url": "/images/brands/nanotec.webp",
      "alt": "Logo Nanotec",
      "category": "Logo Merek",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-logo-ahi",
      "name": "Logo AHI (terang)",
      "url": "/images/logo/ahi-logo.png",
      "alt": "Logo Air Hangat Indonesia",
      "category": "Logo AHI",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-logo-ahi-light",
      "name": "Logo AHI (gelap)",
      "url": "/images/logo/ahi-logo-light.png",
      "alt": "Logo Air Hangat Indonesia untuk latar gelap",
      "category": "Logo AHI",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "media-mark-ahi",
      "name": "Favicon AHI",
      "url": "/images/logo/ahi-mark.png",
      "alt": "Mark logo Air Hangat Indonesia",
      "category": "Logo AHI",
      "type": "image",
      "source": "library",
      "uploadedBy": "usr-admin",
      "uploadedByName": "Admin AHI",
      "createdAt": "2026-01-01T00:00:00.000Z"
    }
  ]
};

export const seedContent = {
  ...baseSeed,
  products: importedProducts,
  mediaAssets: [...baseSeed.mediaAssets, ...importedMediaAssets],
};
