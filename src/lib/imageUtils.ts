export interface CompressedImageResult {
  file: File;
  dataUrl: string;
}

/**
 * Resizes and compresses large mobile camera photos in-browser using a scaled canvas
 * so uploads stay fast (~150-300KB) and never exhaust mobile memory or storage quota.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1200,
  quality = 0.78
): Promise<CompressedImageResult> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not decode image.'));
      image.src = objectUrl;
    });

    const scale = Math.min(
      1,
      maxDimension / Math.max(img.width || 1, img.height || 1)
    );
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable.');
    }
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Image compression failed.'))),
        'image/jpeg',
        quality
      );
    });

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'photo';
    const compressedFile = new File([blob], `${baseName}.jpg`, {
      type: 'image/jpeg',
    });

    // Release canvas backing memory promptly on mobile
    canvas.width = 0;
    canvas.height = 0;

    return { file: compressedFile, dataUrl };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
