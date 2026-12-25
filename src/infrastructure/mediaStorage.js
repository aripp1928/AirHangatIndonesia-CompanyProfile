import { compressImageFile } from './imageCompression.js';
import { friendlyError } from './supabaseErrors.js';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Penyimpanan media mode demo lokal (data URL di localStorage). */
export class LocalMediaStorage {
  isDemo = true;

  async upload(file) {
    const compressed = await compressImageFile(file, { maxSize: 1100 });
    return {
      url: compressed.dataUrl,
      width: compressed.width,
      height: compressed.height,
      bytes: compressed.bytes,
      mimeType: compressed.mimeType,
    };
  }

  async removeByUrl() {
    // Data URL melekat pada konten; tidak ada objek terpisah untuk dihapus.
  }
}

/** Penyimpanan media produksi: Supabase Storage bucket publik `media`. */
export class SupabaseMediaStorage {
  isDemo = false;

  constructor(client, bucket = 'media') {
    this.client = client;
    this.bucket = bucket;
  }

  async upload(file, { userId } = {}) {
    if (!this.client) throw new Error('Klien Supabase belum terkonfigurasi.');
    if (!userId) throw new Error('Sesi Anda tidak valid untuk mengunggah media.');

    const compressed = await compressImageFile(file, { maxSize: 1600, quality: 0.82 });
    if (compressed.bytes > MAX_UPLOAD_BYTES) {
      throw new Error('Ukuran gambar setelah kompresi melebihi batas 5 MB.');
    }

    const extension = compressed.mimeType === 'image/png' ? 'png' : 'webp';
    const random = Math.random().toString(36).slice(2, 8);
    const objectPath = `${userId}/${Date.now()}-${random}.${extension}`;

    const { error } = await this.client.storage.from(this.bucket).upload(objectPath, compressed.blob, {
      contentType: compressed.mimeType,
      cacheControl: '31536000',
      upsert: false,
    });
    if (error) {
      throw new Error(friendlyError(error, 'Gambar gagal diunggah ke Supabase Storage.'));
    }

    const { data } = this.client.storage.from(this.bucket).getPublicUrl(objectPath);
    return {
      url: data.publicUrl,
      width: compressed.width,
      height: compressed.height,
      bytes: compressed.bytes,
      mimeType: compressed.mimeType,
    };
  }

  async removeByUrl(url) {
    const value = String(url ?? '');
    const marker = `/storage/v1/object/public/${this.bucket}/`;
    const index = value.indexOf(marker);
    if (index < 0) return;
    const objectPath = decodeURIComponent(value.slice(index + marker.length).split('?')[0]);
    if (!objectPath) return;
    try {
      await this.client.storage.from(this.bucket).remove([objectPath]);
    } catch (error) {
      // Penghapusan metadata tetap berhasil; objek yatim dapat dibersihkan manual.
      console.warn('Gagal menghapus objek Storage:', error?.message ?? error);
    }
  }
}
