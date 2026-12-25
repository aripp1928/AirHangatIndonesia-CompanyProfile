import PageHero from '../../components/public/PageHero.jsx';
import Button from '../../components/ui/Button.jsx';
import WhatsAppIcon from '../../components/brand/WhatsAppIcon.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageSeo } from '../../hooks/usePageSeo.js';
import { waLink } from '../../utils/format.js';

const DOCUMENTS = {
  privacy: {
    title: 'Kebijakan',
    accent: 'Privasi.',
    eyebrow: 'Legal & privasi',
    description:
      'Kami berkomitmen menjaga keamanan dan kerahasiaan data pribadi yang Anda bagikan melalui situs dan layanan Air Hangat Indonesia.',
    updated: '1 Desember 2026',
    sections: [
      {
        heading: '1. Informasi yang kami kumpulkan',
        paragraphs: [
          'Kami dapat mengumpulkan informasi yang Anda berikan secara langsung, seperti nama, alamat email, nomor telepon, alamat pemasangan, serta detail kebutuhan produk saat Anda mengisi formulir konsultasi atau menghubungi tim kami.',
          'Selain itu, situs ini dapat menyimpan preferensi tampilan dan konten CMS di penyimpanan lokal browser Anda untuk meningkatkan pengalaman penggunaan.',
        ],
      },
      {
        heading: '2. Bagaimana informasi digunakan',
        paragraphs: [
          'Data yang Anda kirimkan digunakan untuk membalas pertanyaan, menyiapkan penawaran, mengatur jadwal survei atau instalasi, serta memberikan dukungan purna jual.',
        ],
        list: [
          'Merespons permintaan konsultasi dan layanan pelanggan.',
          'Memproses pesanan, pengiriman, dan klaim garansi.',
          'Mengirim informasi promo atau artikel hanya bila Anda menyetujuinya.',
        ],
      },
      {
        heading: '3. Perlindungan data',
        paragraphs: [
          'Kami menerapkan langkah teknis dan organisasi yang wajar untuk melindungi data Anda dari akses, perubahan, atau pengungkapan yang tidak sah. Data tidak dijual kepada pihak ketiga.',
          'Dalam hal layanan pemasangan melibatkan teknisi mitra di wilayah Anda, kami hanya membagikan informasi yang diperlukan untuk menyelesaikan pekerjaan tersebut.',
        ],
      },
      {
        heading: '4. Hak Anda',
        paragraphs: [
          'Anda berhak meminta akses, koreksi, atau penghapusan data pribadi yang kami simpan. Untuk mengajukan permintaan tersebut, hubungi kami melalui email atau WhatsApp yang tertera di halaman Kontak.',
        ],
      },
    ],
  },
  terms: {
    title: 'Syarat &',
    accent: 'Ketentuan.',
    eyebrow: 'Legal & ketentuan',
    description:
      'Dengan mengakses situs dan menggunakan layanan Air Hangat Indonesia, Anda dianggap telah membaca dan menyetujui ketentuan berikut.',
    updated: '1 Desember 2026',
    sections: [
      {
        heading: '1. Tentang layanan',
        paragraphs: [
          'PT Air Hangat Indonesia menyediakan informasi produk, konsultasi, penjualan, instalasi, dan layanan purna jual water heater, filter air, panel surya, serta produk terkait di Indonesia.',
          'Harga, ketersediaan stok, dan spesifikasi produk dapat berubah sewaktu-waktu tanpa pemberitahuan terlebih dahulu. Harga final akan dikonfirmasi oleh tim kami saat penawaran resmi diterbitkan.',
        ],
      },
      {
        heading: '2. Pemesanan & pembayaran',
        paragraphs: [
          'Setiap pesanan dianggap sah setelah ada konfirmasi tertulis dari tim penjualan kami. Pembayaran dilakukan sesuai instruksi resmi yang hanya dikeluarkan melalui rekening perusahaan atau kanal resmi yang tercantum di situs ini.',
          'Kami tidak bertanggung jawab atas transaksi yang dilakukan melalui pihak yang mengatasnamakan AHI tanpa verifikasi resmi.',
        ],
      },
      {
        heading: '3. Pengiriman & instalasi',
        paragraphs: [
          'Jadwal pengiriman dan instalasi disepakati bersama berdasarkan ketersediaan unit, kondisi lokasi, dan jadwal teknisi. Keterlambatan akibat force majeure akan diinformasikan sesegera mungkin.',
          'Pastikan lokasi pemasangan memiliki akses yang memadai dan kondisi kelistrikan yang sesuai standar. Tim kami akan melakukan survei bila diperlukan.',
        ],
      },
      {
        heading: '4. Garansi & purna jual',
        paragraphs: [
          'Garansi mengikuti ketentuan resmi masing-masing merek. Kerusakan akibat pemasangan oleh pihak lain, kesalahan penggunaan, atau modifikasi tanpa persetujuan dapat memengaruhi cakupan garansi.',
          'Layanan servis berkala tersedia untuk semua merek yang kami distribusikan. Hubungi customer care untuk penjadwalan.',
        ],
      },
      {
        heading: '5. Hak kekayaan intelektual',
        paragraphs: [
          'Seluruh konten situs, termasuk teks, grafis, logo, dan desain, dilindungi oleh hukum yang berlaku. Anda tidak diperkenankan menyalin atau menggunakannya untuk kepentingan komersial tanpa izin tertulis.',
        ],
      },
    ],
  },
};

export default function LegalPage({ type = 'privacy' }) {
  const doc = DOCUMENTS[type] ?? DOCUMENTS.privacy;
  const { state } = useContent();
  const { settings } = state;
  usePageSeo({
    title: type === 'privacy' ? 'Kebijakan Privasi' : 'Syarat & Ketentuan',
    description: doc.description,
    path: type === 'privacy' ? '/kebijakan-privasi' : '/syarat-ketentuan',
    jsonLd: [{ '@type': 'WebPage', name: type === 'privacy' ? 'Kebijakan Privasi' : 'Syarat & Ketentuan' }],
  });

  return (
    <div className="legal-page">
      <PageHero
        eyebrow={doc.eyebrow}
        title={doc.title}
        accent={doc.accent}
        description={doc.description}
        breadcrumbs={[
          { label: 'Beranda', to: '/' },
          { label: type === 'privacy' ? 'Kebijakan Privasi' : 'Syarat & Ketentuan' },
        ]}
      />

      <section className="section legal-section">
        <div className="container legal-layout">
          <article className="legal-card">
            <p className="legal-card__updated">Terakhir diperbarui: {doc.updated}</p>
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.list ? (
                  <ul>
                    {section.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </article>

          <aside className="legal-aside">
            <div className="aside-card aside-card--accent">
              <span className="aside-card__eyebrow">Ada pertanyaan?</span>
              <h3>Tim kami siap membantu</h3>
              <p>
                Untuk pertanyaan terkait privasi, ketentuan layanan, atau data Anda, hubungi kami
                melalui kanal resmi berikut.
              </p>
              <Button
                href={waLink(
                  settings.whatsapp,
                  'Halo Admin Air Hangat Indonesia, saya memiliki pertanyaan terkait kebijakan privasi / syarat ketentuan. Terima kasih.',
                )}
                variant="primary"
                size="sm"
                icon={WhatsAppIcon}
                className="btn--block"
              >
                Hubungi kami
              </Button>
              <a href={`mailto:${settings.email}`} className="legal-aside__mail">
                {settings.email}
              </a>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
