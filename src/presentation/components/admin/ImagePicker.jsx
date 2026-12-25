import { useRef, useState } from 'react';
import { Check, ImageOff, Images, Upload } from 'lucide-react';
import Drawer from './Drawer.jsx';
import Field from './Field.jsx';
import { useToast } from '../../hooks/useToast.js';
import { useContent } from '../../hooks/useContent.js';
import { fileToCompressedDataUrl, imageLibrary } from '../../utils/image.js';

/**
 * Image picker with three sources: direct URL, curated asset gallery, and
 * client-side compressed upload (stored as data URL in the CMS state).
 */
export default function ImagePicker({
  id = 'image-picker',
  label = 'Gambar',
  value = '',
  onChange,
  hint,
  aspect = 'wide',
}) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const { toast } = useToast();
  const { state, service } = useContent();

  const mediaAssets = state.mediaAssets ?? [];
  const galleryGroups = mediaAssets.length
    ? Object.entries(
        mediaAssets.reduce((groups, asset) => {
          const category = asset.category || 'Umum';
          if (!groups[category]) groups[category] = [];
          groups[category].push({ src: asset.url, label: asset.name || asset.url });
          return groups;
        }, {}),
      ).map(([label, images]) => ({ label, images }))
    : imageLibrary;

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      try {
        service.upsertMedia({
          name: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || label,
          url: dataUrl,
          alt: label,
          category: 'Unggahan',
          source: 'upload',
        });
      } catch (libraryError) {
        toast(
          libraryError.message
            ? `Gambar tetap dapat dipakai di formulir ini, tetapi belum masuk library: ${libraryError.message}`
            : 'Gambar tetap dapat dipakai di formulir ini, tetapi belum masuk media library.',
          'error',
        );
      }
      onChange(dataUrl);
      toast('Gambar berhasil diunggah, dikompres, dan ditambahkan ke media library.');
    } catch (error) {
      toast(error.message || 'Gagal mengunggah gambar.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Field
      label={label}
      htmlFor={`${id}-url`}
      hint={hint ?? 'Pilih dari galeri, unggah gambar baru, atau tempel tautan gambar.'}
      full
    >
      <div className="image-picker">
        <div className={`image-picker__preview image-picker__preview--${aspect}`}>
          {value ? (
            <img src={value} alt="Pratinjau gambar" />
          ) : (
            <span className="image-picker__empty">
              <ImageOff size={24} aria-hidden="true" />
              Belum ada gambar
            </span>
          )}
        </div>

        <div className="image-picker__controls">
          <div className="image-picker__actions">
            <button type="button" className="btn btn--outline-dark btn--sm" onClick={() => setGalleryOpen(true)}>
              <Images size={15} aria-hidden="true" />
              Pilih dari galeri
            </button>
            <button
              type="button"
              className="btn btn--outline-dark btn--sm"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              <Upload size={15} aria-hidden="true" />
              {busy ? 'Memproses…' : 'Unggah gambar'}
            </button>
            {value ? (
              <button
                type="button"
                className="btn btn--ghost-dark btn--sm"
                onClick={() => onChange('')}
              >
                Kosongkan
              </button>
            ) : null}
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={handleFile}
              tabIndex={-1}
            />
          </div>

          <div className="image-picker__url">
            <label htmlFor={`${id}-url`}>Atau tempel URL gambar</label>
            <input
              id={`${id}-url`}
              type="text"
              value={value.startsWith('data:') ? '' : value}
              placeholder="https://… atau /images/catalog/…"
              onChange={(event) => onChange(event.target.value)}
            />
          </div>
          {value.startsWith('data:') ? (
            <span className="image-picker__data-note">
              Gambar hasil unggahan tersimpan langsung di data CMS (format terkompresi).
            </span>
          ) : null}
        </div>
      </div>

      <Drawer
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        eyebrow="Pustaka aset"
        title="Pilih gambar"
        description="Klik salah satu aset dari Media Library untuk menggunakannya. Kelola aset di menu Media Library."
        size="lg"
      >
        <div className="gallery-picker">
          {galleryGroups.map((group) => (
            <section key={group.label}>
              <h3>{group.label}</h3>
              <div className="gallery-picker__grid">
                {group.images.map((item) => {
                  const active = value === item.src;
                  return (
                    <button
                      key={`${item.src}-${item.label}`}
                      type="button"
                      className={`gallery-picker__item ${active ? 'is-active' : ''}`}
                      onClick={() => {
                        onChange(item.src);
                        setGalleryOpen(false);
                      }}
                    >
                      <span className="gallery-picker__thumb">
                        <img src={item.src} alt={item.label} loading="lazy" />
                        {active ? (
                          <span className="gallery-picker__check" aria-hidden="true">
                            <Check size={15} />
                          </span>
                        ) : null}
                      </span>
                      <span className="gallery-picker__label">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </Drawer>
    </Field>
  );
}
