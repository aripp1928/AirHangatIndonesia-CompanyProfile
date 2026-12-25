export const imageLibrary = [
  {
    label: 'Produk (latar transparan)',
    images: [
      { src: '/images/catalog/elterra-10-gcb.webp', label: 'Elterra 10 GCB' },
      { src: '/images/catalog/elterra-15-gcb.webp', label: 'Elterra 15 GCB' },
      { src: '/images/catalog/elterra-he-15-gci.webp', label: 'Elterra HE-15 GCI' },
      { src: '/images/catalog/handal-eco-151.webp', label: 'Handal Eco 151' },
      { src: '/images/catalog/handal-prime-151.webp', label: 'Handal Prime 151' },
      { src: '/images/catalog/handal-prime-181.webp', label: 'Handal Prime 181' },
      { src: '/images/catalog/handal-prime-182.webp', label: 'Handal Prime 182' },
      { src: '/images/catalog/solar-water-heater.webp', label: 'Solar Water Heater' },
      { src: '/images/catalog/daalderop-electric-15l.webp', label: 'Daalderop Electric 15L' },
      { src: '/images/catalog/gas-water-heater.webp', label: 'Gas Water Heater' },
      { src: '/images/catalog/heat-pump-water-heater.webp', label: 'Heat Pump' },
      { src: '/images/catalog/filter-air.webp', label: 'Filter Air' },
      { src: '/images/catalog/panel-surya.webp', label: 'Panel Surya' },
      { src: '/images/catalog/aksesoris.webp', label: 'Aksesoris' },
    ],
  },
  {
    label: 'Foto proyek & artikel',
    images: [
      { src: '/images/about/install-solahart.webp', label: 'Instalasi Solahart' },
      { src: '/images/about/install-handal.webp', label: 'Instalasi Handal' },
      { src: '/images/about/install-ariston.webp', label: 'Instalasi Ariston' },
      { src: '/images/about/install-solahart-2.webp', label: 'Instalasi Solahart 2' },
      { src: '/images/hero/hero-3.webp', label: 'Artikel panel surya' },
      { src: '/images/hero/hero-5.webp', label: 'Artikel heat pump' },
      { src: '/images/about/install-solahart-2.webp', label: 'Artikel servis' },
      { src: '/images/posts/annual-meeting-dealer.jpg', label: 'Annual meeting dealer' },
      { src: '/images/posts/empat-penghargaan.jpg', label: 'Penghargaan' },
    ],
  },
  {
    label: 'Logo merek',
    images: [
      { src: '/images/brands/elterra.png', label: 'Elterra' },
      { src: '/images/brands/handal.webp', label: 'Handal' },
      { src: '/images/brands/solahart.webp', label: 'Solahart' },
      { src: '/images/brands/ariston.webp', label: 'Ariston' },
      { src: '/images/brands/atlantic.png', label: 'Atlantic' },
      { src: '/images/brands/rinnai.webp', label: 'Rinnai' },
      { src: '/images/brands/daalderop.png', label: 'Daalderop' },
      { src: '/images/brands/wika.png', label: 'Wika' },
      { src: '/images/brands/solterra.webp', label: 'Solterra' },
      { src: '/images/brands/nanotec.webp', label: 'Nanotec' },
    ],
  },
];

/** Convert an uploaded image into a compressed data URL using a canvas. */
export function fileToCompressedDataUrl(file, maxSize = 1100) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (JPG, PNG, atau WebP).'));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('Ukuran gambar maksimal 8 MB.'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      try {
        const ratio = Math.min(1, maxSize / Math.max(image.width, image.height));
        const width = Math.max(1, Math.round(image.width * ratio));
        const height = Math.max(1, Math.round(image.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/webp', 0.8);
        resolve(dataUrl);
      } catch {
        reject(new Error('Gagal memproses gambar. Coba gambar lain.'));
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gambar tidak dapat dibaca.'));
    };

    image.src = objectUrl;
  });
}
