/**
 * Kompresi gambar di browser sebelum diunggah ke Supabase Storage / localStorage demo.
 * Mengembalikan WebP terkompresi beserta metadata untuk media library.
 */
export function compressImageFile(file, { maxSize = 1400, quality = 0.82 } = {}) {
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

        const finish = (blob) => {
          if (!blob) {
            reject(new Error('Gagal memproses gambar. Coba gambar lain.'));
            return;
          }
          const reader = new FileReader();
          reader.onload = () => {
            resolve({
              dataUrl: String(reader.result),
              blob,
              width,
              height,
              bytes: blob.size,
              mimeType: blob.type || 'image/webp',
            });
          };
          reader.onerror = () => reject(new Error('Gagal membaca hasil kompresi gambar.'));
          reader.readAsDataURL(blob);
        };

        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob((blob) => finish(blob), 'image/webp', quality);
        } else {
          const dataUrl = canvas.toDataURL('image/webp', quality);
          const [header, base64] = dataUrl.split(',');
          const binary = atob(base64);
          const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
          finish(new Blob([bytes], { type: header.slice(5, header.indexOf(';')) || 'image/webp' }));
        }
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

/** Convert an uploaded image into a compressed data URL using a canvas. */
export async function fileToCompressedDataUrl(file, maxSize = 1100) {
  const result = await compressImageFile(file, { maxSize });
  return result.dataUrl;
}
