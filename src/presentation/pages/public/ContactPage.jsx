import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import PageHero from '../../components/public/PageHero.jsx';
import Button from '../../components/ui/Button.jsx';
import WhatsAppIcon from '../../components/brand/WhatsAppIcon.jsx';
import { useContent } from '../../hooks/useContent.js';
import { usePageSeo } from '../../hooks/usePageSeo.js';
import { useToast } from '../../hooks/useToast.js';
import { telHref, waLink } from '../../utils/format.js';

const TOPICS = [
  'Konsultasi Pemasangan',
  'Penawaran Produk',
  'Penawaran Proyek',
  'Servis Water Heater',
  'Garansi & Sparepart',
  'Kerja Sama & Kemitraan',
  'Lainnya',
];

const makeInitialForm = (productName) => ({
  name: '',
  email: '',
  phone: '',
  topic: productName ? 'Penawaran Produk' : 'Konsultasi Pemasangan',
  message: productName
    ? `Halo, saya ingin mendapatkan penawaran untuk produk ${productName}. Mohon informasi harga terbaru, ketersediaan, dan estimasi biaya pemasangannya. Terima kasih.`
    : '',
});

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Nama lengkap wajib diisi.';
  if (!form.email.trim()) errors.email = 'Alamat email wajib diisi.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Format email belum benar.';
  }
  if (form.phone.trim() && form.phone.replace(/\D/g, '').length < 9) {
    errors.phone = 'Nomor telepon terlalu pendek.';
  }
  if (form.message.trim().length < 12) {
    errors.message = 'Tuliskan pesan Anda minimal 12 karakter agar kami dapat membantu.';
  }
  return errors;
}

export default function ContactPage() {
  const { state, service } = useContent();
  const { settings } = state;
  usePageSeo({
    title: 'Kontak',
    description: 'Hubungi PT Air Hangat Indonesia untuk konsultasi, penawaran produk, survei instalasi, servis, atau kerja sama proyek water heater dan energi surya.',
    path: '/kontak',
    jsonLd: [
      {
        '@type': 'ContactPage',
        name: `Kontak ${settings.siteName || 'Air Hangat Indonesia'}`,
        mainEntity: {
          '@type': 'Organization',
          name: settings.legalName || settings.siteName || 'PT Air Hangat Indonesia',
          telephone: settings.phone,
          email: settings.email,
          address: { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'ID' },
        },
      },
    ],
  });
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const productName = searchParams.get('produk') || '';
  const [form, setForm] = useState(() => makeInitialForm(productName));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [sending, setSending] = useState(false);

  const waHref = waLink(
    settings.whatsapp,
    'Halo Admin Air Hangat Indonesia, saya ingin bertanya. Terima kasih.',
  );

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      toast('Periksa kembali data yang ditandai, ya.', 'error');
      return;
    }
    setSending(true);
    try {
      const saved = await service.submitMessage(form);
      setSubmitted(saved);
      setForm(makeInitialForm(''));
      setErrors({});
      toast('Pesan Anda berhasil dikirim. Terima kasih telah menghubungi kami.');
    } catch (error) {
      toast(error.message || 'Pesan belum berhasil dikirim. Silakan coba lagi.', 'error');
    } finally {
      setSending(false);
    }
  };

  const resetAfterSubmit = () => {
    setSubmitted(null);
    setForm(makeInitialForm(productName));
  };

  return (
    <div className="contact-page">
      <PageHero
        eyebrow="Hubungi Air Hangat Indonesia"
        title="Mari bicara tentang"
        accent="kenyamanan Anda."
        description="Konsultasi, permintaan penawaran, layanan servis, atau kerja sama proyek — pilih cara yang paling nyaman untuk Anda. Kami siap mendengar."
        breadcrumbs={[{ label: 'Beranda', to: '/' }, { label: 'Kontak' }]}
        aside={
          <div className="hero-help-card">
            <span className="hero-help-card__icon">
              <Clock size={22} aria-hidden="true" />
            </span>
            <div>
              <strong>Kami online 24 jam</strong>
              <p>{settings.hours}</p>
            </div>
            <a href={telHref(settings.phone)} className="hero-help-card__phone">
              <Phone size={15} aria-hidden="true" />
              {settings.phone}
            </a>
          </div>
        }
      />

      <section className="section contact-section">
        <div className="container contact-grid">
          <div className="contact-form-card" data-reveal>
            {submitted ? (
              <div className="form-success" role="status">
                <span className="form-success__icon">
                  <CheckCircle2 size={34} aria-hidden="true" />
                </span>
                <h2>Pesan Anda sudah kami terima!</h2>
                <p>
                  Terima kasih, <strong>{submitted.name}</strong>. Tim kami akan menghubungi Anda
                  melalui <strong>{submitted.email}</strong> dalam 1×24 jam kerja.
                </p>
                <span className="form-success__ref">Nomor referensi: {submitted.id}</span>
                <div className="form-success__actions">
                  <Button
                    href={waLink(
                      settings.whatsapp,
                      `Halo Admin Air Hangat Indonesia, saya baru mengirim pesan melalui website dengan nomor referensi ${submitted.id}. Saya ingin dibantu lebih lanjut. Terima kasih.`,
                    )}
                    variant="whatsapp"
                    icon={WhatsAppIcon}
                  >
                    Lanjutkan via WhatsApp
                  </Button>
                  <Button variant="outline-dark" onClick={resetAfterSubmit}>
                    Kirim pesan lain
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="contact-form-card__head">
                  <span className="eyebrow">
                    <span className="eyebrow__line" aria-hidden="true" />
                    Formulir pesan
                  </span>
                  <h2>
                    Ceritakan kebutuhan Anda, <em className="serif-accent">kami bantu carikan solusinya.</em>
                  </h2>
                  <p>Isi formulir di bawah ini. Tanda * menandakan kolom wajib diisi.</p>
                </div>

                {productName ? (
                  <div className="contact-product-note">
                    <Sparkles size={17} aria-hidden="true" />
                    <span>
                      Anda menanyakan produk <strong>{productName}</strong>. Kami sudah menyiapkan
                      pesannya untuk Anda.
                    </span>
                  </div>
                ) : null}

                <form className="contact-form" onSubmit={handleSubmit} noValidate>
                  <div className="form-row">
                    <div className={`form-field ${errors.name ? 'has-error' : ''}`}>
                      <label htmlFor="contact-name">Nama lengkap *</label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={updateField('name')}
                        placeholder="Contoh: Ayu Lestari"
                        autoComplete="name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'error-name' : undefined}
                      />
                      {errors.name ? (
                        <span className="form-field__error" id="error-name">
                          {errors.name}
                        </span>
                      ) : null}
                    </div>
                    <div className={`form-field ${errors.email ? 'has-error' : ''}`}>
                      <label htmlFor="contact-email">Email *</label>
                      <input
                        id="contact-email"
                        type="email"
                        value={form.email}
                        onChange={updateField('email')}
                        placeholder="nama@email.com"
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'error-email' : undefined}
                      />
                      {errors.email ? (
                        <span className="form-field__error" id="error-email">
                          {errors.email}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className={`form-field ${errors.phone ? 'has-error' : ''}`}>
                      <label htmlFor="contact-phone">Nomor WhatsApp</label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={form.phone}
                        onChange={updateField('phone')}
                        placeholder="0812-3456-7890"
                        autoComplete="tel"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'error-phone' : undefined}
                      />
                      {errors.phone ? (
                        <span className="form-field__error" id="error-phone">
                          {errors.phone}
                        </span>
                      ) : null}
                    </div>
                    <div className="form-field">
                      <label htmlFor="contact-topic">Topik</label>
                      <select id="contact-topic" value={form.topic} onChange={updateField('topic')}>
                        {TOPICS.map((topic) => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className={`form-field ${errors.message ? 'has-error' : ''}`}>
                    <label htmlFor="contact-message">Pesan Anda *</label>
                    <textarea
                      id="contact-message"
                      rows="5"
                      value={form.message}
                      onChange={updateField('message')}
                      placeholder="Ceritakan kebutuhan Anda, misalnya jumlah kamar mandi, jenis bangunan, atau lokasi pemasangan…"
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'error-message' : undefined}
                    />
                    {errors.message ? (
                      <span className="form-field__error" id="error-message">
                        {errors.message}
                      </span>
                    ) : (
                      <span className="form-field__hint">
                        Semakin detail, semakin akurat rekomendasi yang dapat kami berikan.
                      </span>
                    )}
                  </div>

                  <div className="contact-form__foot">
                    <p>
                      <ShieldCheck size={16} aria-hidden="true" />
                      Data Anda aman dan hanya digunakan untuk membalas pesan ini.
                    </p>
                    <Button type="submit" variant="primary" size="lg" icon={Send} disabled={sending}>
                      {sending ? 'Mengirim…' : 'Kirim pesan'}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>

          <aside className="contact-aside" data-reveal>
            <div className="contact-quick-card">
              <span className="contact-quick-card__icon">
                <WhatsAppIcon size={26} />
              </span>
              <h3>Butuh jawaban lebih cepat?</h3>
              <p>
                Tim customer care kami online setiap hari. Chat langsung untuk respon dalam hitungan
                menit.
              </p>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer noopener"
                className="btn btn--whatsapp btn--md btn--block"
              >
                <WhatsAppIcon size={18} />
                <span>Chat via WhatsApp</span>
              </a>
              <a href={telHref(settings.phone)} className="contact-quick-card__phone">
                <Phone size={16} aria-hidden="true" />
                {settings.phone}
              </a>
            </div>

            <div className="contact-details-card">
              <h3>Informasi kontak</h3>
              <ul>
                <li>
                  <span className="contact-details-card__icon">
                    <Mail size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span>Email</span>
                    <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  </div>
                </li>
                <li>
                  <span className="contact-details-card__icon">
                    <Phone size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span>Telepon</span>
                    <a href={telHref(settings.landline)}>{settings.landline}</a>
                    <small>Kantor · Senin–Sabtu, 08.00–17.00 WIB</small>
                  </div>
                </li>
                <li>
                  <span className="contact-details-card__icon">
                    <MapPin size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span>Alamat kantor</span>
                    <p>{settings.address}</p>
                  </div>
                </li>
                <li>
                  <span className="contact-details-card__icon">
                    <Clock size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <span>Jam layanan</span>
                    <p>{settings.hours}</p>
                  </div>
                </li>
              </ul>
            </div>
          </aside>
        </div>

        <div className="container">
          <div className="map-panel" data-reveal>
            <div className="map-panel__visual" aria-hidden="true">
              <svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice">
                <rect width="800" height="360" fill="#DCE9F6" />
                <path d="M-20 90 C160 60 280 130 430 95 S690 40 830 80" fill="none" stroke="#F6FAFF" strokeWidth="26" />
                <path d="M-20 250 C150 210 330 300 510 240 S720 200 840 235" fill="none" stroke="#F6FAFF" strokeWidth="34" />
                <path d="M120 -20 C140 120 210 240 180 380" fill="none" stroke="#F6FAFF" strokeWidth="22" />
                <path d="M620 -20 C580 120 640 230 600 380" fill="none" stroke="#F6FAFF" strokeWidth="28" />
                <path d="M300 -20 C320 90 360 180 420 380" fill="none" stroke="#C3D4E3" strokeWidth="5" strokeDasharray="10 10" />
                <circle cx="430" cy="120" r="44" fill="#BFE6FF" />
                <circle cx="255" cy="300" r="55" fill="#D5E8F7" />
                <rect x="680" y="52" width="90" height="58" rx="10" fill="#C9D9E8" />
                <rect x="36" y="156" width="74" height="48" rx="10" fill="#C9D9E8" />
                <rect x="500" y="268" width="70" height="48" rx="10" fill="#C9D9E8" />
              </svg>
              <span className="map-pin">
                <MapPin size={22} aria-hidden="true" />
              </span>
              <span className="map-label">AHI · Cibubur, Bogor</span>
            </div>
            <div className="map-panel__info">
              <span className="eyebrow">
                <span className="eyebrow__line" aria-hidden="true" />
                Lokasi kantor
              </span>
              <h2>Kunjungi kami di <em className="serif-accent">Cibubur.</em></h2>
              <p>{settings.address}</p>
              <p className="map-panel__note">
                Kunjungan ke kantor mohon dijadwalkan terlebih dahulu melalui WhatsApp atau telepon.
              </p>
              <Button href={settings.mapsUrl} variant="dark" arrow>
                Buka di Google Maps
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
