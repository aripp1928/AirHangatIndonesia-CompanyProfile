import {
  ArrowDown,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  HardHat,
  HeartHandshake,
  MessagesSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import PageHero from '../../components/public/PageHero.jsx';
import Button from '../../components/ui/Button.jsx';
import Accordion from '../../components/ui/Accordion.jsx';
import WhatsAppIcon from '../../components/brand/WhatsAppIcon.jsx';
import CtaBanner from '../../components/public/CtaBanner.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageSeo } from '../../hooks/usePageSeo.js';
import { serviceIconMap } from '../../utils/icons.js';
import { waLink } from '../../utils/format.js';
import { isContentVisible } from '../../../domain/content.js';

const PROCESS_STEPS = [
  {
    icon: MessagesSquare,
    title: 'Konsultasi kebutuhan',
    text: 'Ceritakan jumlah penghuni, titik air, dan anggaran Anda. Kami bantu menentukan teknologi serta kapasitas yang paling pas.',
  },
  {
    icon: ClipboardCheck,
    title: 'Survei & penawaran',
    text: 'Teknisi memeriksa lokasi, daya listrik, struktur atap, dan jalur pipa. Anda menerima penawaran rinci tanpa biaya tersembunyi.',
  },
  {
    icon: HardHat,
    title: 'Instalasi profesional',
    text: 'Pemasangan dikerjakan teknisi bersertifikat dengan standar keselamatan, kerapian, dan pengujian tekanan sebelum digunakan.',
  },
  {
    icon: HeartHandshake,
    title: 'Serah terima & purna jual',
    text: 'Kami menjelaskan cara penggunaan, menyerahkan kartu garansi, dan tetap mendampingi untuk perawatan berkala.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'Berapa lama proses pemasangan water heater?',
    answer:
      'Untuk water heater listrik atau gas rumah tangga, pemasangan umumnya selesai dalam 2–4 jam setelah unit dan perlengkapan tersedia. Instalasi solar water heater atau sistem heat pump komersial memerlukan waktu 1–3 hari tergantung kompleksitas lokasi.',
  },
  {
    question: 'Apakah survei lokasi dikenakan biaya?',
    answer:
      'Survei lokasi di area Jabodetabek dan kota-kota layanan utama kami gratis tanpa kewajiban membeli. Untuk wilayah lain, biaya survei akan diinformasikan terlebih dahulu dan dapat disesuaikan bila Anda melanjutkan pemasangan.',
  },
  {
    question: 'Merek water heater apa saja yang tersedia?',
    answer:
      'Kami menyediakan 11 merek resmi, di antaranya Elterra, Handal, Solahart, Ariston, Atlantic, Rinnai, Daalderop, Wika, Solterra, dan Nanotec — untuk kategori listrik, gas, solar, heat pump, filter air, hingga panel surya.',
  },
  {
    question: 'Bagaimana prosedur klaim garansi?',
    answer:
      'Cukup hubungi call center atau WhatsApp kami dengan menyertakan nomor seri dan foto kendala. Tim kami akan melakukan diagnosa awal, menjadwalkan kunjungan teknisi bila diperlukan, dan memproses penggantian sparepart sesuai ketentuan garansi merek.',
  },
  {
    question: 'Apakah AHI melayani proyek di luar Jabodetabek?',
    answer:
      'Ya. Kami melayani pengiriman dan koordinasi instalasi proyek ke seluruh Indonesia melalui jaringan teknisi dan mitra resmi kami. Untuk proyek di luar area layanan utama, jadwal dan skema pengerjaan disusun bersama tim proyek Anda.',
  },
];

export default function ServicesPage() {
  const { state } = useContent();
  const { settings } = state;
  const services = state.services.filter((service) => isContentVisible(service));
  usePageSeo({
    title: 'Layanan',
    description:
      'Layanan konsultasi, survei lokasi, instalasi profesional, dan purna jual water heater, filter air, serta panel surya dari PT Air Hangat Indonesia.',
    path: '/layanan',
    jsonLd: [
      {
        '@type': 'Service',
        serviceType: 'Instalasi & servis water heater',
        provider: { '@id': `${settings?.seo?.siteUrl || ''}/#organization` },
        areaServed: 'Indonesia',
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Layanan Air Hangat Indonesia',
          itemListElement: services.map((service) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: service.title, description: service.summary },
          })),
        },
      },
    ],
  });
  const consultHref = waLink(
    settings.whatsapp,
    'Halo Admin Air Hangat Indonesia, saya ingin berkonsultasi tentang layanan water heater. Terima kasih.',
  );

  return (
    <div className="services-page">
      <PageHero
        eyebrow="Layanan Air Hangat Indonesia"
        title="Kami mengawal setiap tetes"
        accent="kehangatan."
        description="Lebih dari sekadar menjual unit. Dari pemilihan teknologi yang tepat hingga perawatan bertahun-tahun ke depan, satu tim mendampingi Anda di setiap langkah."
        breadcrumbs={[{ label: 'Beranda', to: '/' }, { label: 'Layanan' }]}
        aside={
          <div className="hero-help-card">
            <span className="hero-help-card__icon">
              <MessagesSquare size={22} aria-hidden="true" />
            </span>
            <div>
              <strong>Respon cepat, solusi tepat</strong>
              <p>Konsultasi gratis bersama konsultan teknis kami — tanpa kewajiban membeli.</p>
            </div>
            <Button href={consultHref} variant="primary" size="sm" icon={WhatsAppIcon}>
              Mulai konsultasi
            </Button>
          </div>
        }
      >
        <Button href="#layanan-utama" variant="primary" size="lg" icon={ArrowDown}>
          Jelajahi layanan
        </Button>
        <Button href={consultHref} variant="outline-light" size="lg" icon={WhatsAppIcon}>
          Konsultasi gratis
        </Button>
      </PageHero>

      <section className="section services-catalog" id="layanan-utama">
        <div className="container">
          <div className="section-intro" data-reveal>
            <span className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Apa yang kami kerjakan
            </span>
            <h2>
              Enam layanan, satu standar <em className="serif-accent">kehangatan.</em>
            </h2>
            <p>
              Setiap layanan dirancang untuk mengurangi kerumitan Anda — dari perencanaan hingga
              pemeliharaan jangka panjang.
            </p>
          </div>

          <div className="service-list-grid">
            {services.map((service, index) => {
              const Icon = serviceIconMap[service.icon] ?? Sparkles;
              const inquiryHref = waLink(
                settings.whatsapp,
                `Halo Admin Air Hangat Indonesia, saya ingin informasi lebih lanjut mengenai layanan "${service.title}". Terima kasih.`,
              );
              return (
                <article
                  className="service-detail-card"
                  key={service.id}
                  data-reveal
                  style={{ '--delay': `${(index % 2) * 80}ms` }}
                >
                  <div className="service-detail-card__head">
                    <span className="service-detail-card__icon">
                      <Icon size={26} aria-hidden="true" />
                    </span>
                    <span className="service-detail-card__index">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3>{service.title}</h3>
                  <p className="service-detail-card__summary">{service.summary}</p>
                  {service.details ? <p className="service-detail-card__details">{service.details}</p> : null}
                  {service.features?.length ? (
                    <ul className="service-detail-card__features">
                      {service.features.map((feature) => (
                        <li key={feature}>
                          <Check size={15} aria-hidden="true" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <a href={inquiryHref} target="_blank" rel="noreferrer noopener" className="text-link">
                    Konsultasikan layanan ini
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section process-section">
        <div className="process-section__glow" aria-hidden="true" />
        <div className="container">
          <div className="section-intro section-intro--light" data-reveal>
            <span className="eyebrow eyebrow--light">
              <span className="eyebrow__line" aria-hidden="true" />
              Cara kami bekerja
            </span>
            <h2>
              Proses yang transparan, <em className="serif-accent">hasil yang tenang.</em>
            </h2>
            <p>Empat langkah sederhana agar Anda tahu persis apa yang terjadi di setiap tahap.</p>
          </div>

          <ol className="process-grid">
            {PROCESS_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <li
                  className="process-step"
                  key={step.title}
                  data-reveal
                  style={{ '--delay': `${index * 80}ms` }}
                >
                  <span className="process-step__number">0{index + 1}</span>
                  <span className="process-step__icon">
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              );
            })}
          </ol>

          <div className="process-guarantees" data-reveal>
            <span><ShieldCheck size={18} aria-hidden="true" /> Garansi resmi setiap merek</span>
            <span><CheckCircle2 size={18} aria-hidden="true" /> Teknisi tersertifikasi</span>
            <span><CheckCircle2 size={18} aria-hidden="true" /> Penawaran transparan</span>
          </div>
        </div>
      </section>

      <section className="section faq-section">
        <div className="container faq-grid">
          <div className="faq-intro" data-reveal>
            <span className="eyebrow">
              <span className="eyebrow__line" aria-hidden="true" />
              Tanya jawab
            </span>
            <h2>
              Pertanyaan yang sering <em className="serif-accent">diajukan.</em>
            </h2>
            <p>
              Belum menemukan jawaban yang Anda cari? Tim customer care kami siap membantu kapan
              pun melalui WhatsApp atau telepon.
            </p>
            <div className="faq-intro__card">
              <span className="faq-intro__icon">
                <MessagesSquare size={20} aria-hidden="true" />
              </span>
              <div>
                <strong>Masih ada pertanyaan?</strong>
                <p>Rata-rata kami membalas dalam 15 menit di jam kerja.</p>
              </div>
              <Button href={consultHref} variant="dark" size="sm" icon={WhatsAppIcon}>
                Tanya sekarang
              </Button>
            </div>
          </div>

          <div data-reveal>
            <Accordion items={FAQ_ITEMS} />
          </div>
        </div>
      </section>

      <CtaBanner
        title="Mari rancang sistem air hangat"
        accent="untuk tempat Anda."
        description="Baik untuk satu kamar mandi maupun properti dengan puluhan kamar, tim kami siap menyusun solusi yang paling efisien."
      />
    </div>
  );
}
