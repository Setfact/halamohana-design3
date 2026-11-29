const DB_NAME = 'hm_cms_files_db';
const STORE_NAME = 'uploaded_blobs';
const memoryFallback = new Map<string, Blob>();

function openFilesDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Persists an uploaded file (e.g., 5 MB PDF CV or document) in IndexedDB
 * so it remains previewable/downloadable even after full browser reloads,
 * avoiding localStorage's ~5 MB QuotaExceededError.
 */
export async function saveUploadedFileBlob(key: string, file: Blob): Promise<void> {
  memoryFallback.set(key, file);
  const db = await openFilesDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(file, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getUploadedFileBlob(key: string): Promise<Blob | null> {
  const mem = memoryFallback.get(key);
  if (mem) return mem;

  const db = await openFilesDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function deleteUploadedFileBlob(key: string): Promise<void> {
  memoryFallback.delete(key);
  const db = await openFilesDb();
  if (!db) return;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * Converts an image file to an optimized, persistent base64 Data URL.
 * Automatically downscales large camera photos (e.g. 4000px down to 1600px max)
 * to keep memory light and avoid localStorage quota limits, while maintaining high fidelity.
 * SVG files are preserved as clean SVG Data URLs.
 */
export function fileToOptimizedDataUrl(
  file: File,
  maxDim = 1600,
  quality = 0.88
): Promise<{ dataUrl: string; dimensions: string }> {
  return new Promise((resolve, reject) => {
    // If SVG, read directly as Data URL
    if (file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          dataUrl: reader.result as string,
          dimensions: 'Vector / SVG',
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const rawDataUrl = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        const originalDim = `${width}x${height}`;

        // If dimensions fit within bounds and size is small (< 300 KB), keep original
        if (width <= maxDim && height <= maxDim && file.size < 300 * 1024) {
          resolve({ dataUrl: rawDataUrl, dimensions: originalDim });
          return;
        }

        // Downscale while maintaining aspect ratio
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        try {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ dataUrl: rawDataUrl, dimensions: originalDim });
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);

          // Use PNG if original is PNG and has transparency, otherwise JPEG for compression
          const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
          const outputMime = isPng ? 'image/png' : 'image/jpeg';
          const optimized = canvas.toDataURL(outputMime, quality);
          resolve({
            dataUrl: optimized,
            dimensions: `${width}x${height}`,
          });
        } catch {
          resolve({ dataUrl: rawDataUrl, dimensions: originalDim });
        }
      };
      img.onerror = () => {
        resolve({
          dataUrl: rawDataUrl,
          dimensions: 'Unknown',
        });
      };
      img.src = rawDataUrl;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
