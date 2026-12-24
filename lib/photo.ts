/** The server accepts these formats, up to this size. */
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const MAX_ORIGINAL_BYTES = 30 * 1024 * 1024;
const MAX_SIDE = 1600;

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read this photo."));
    reader.readAsDataURL(file);
  });
}

/** Redraws a photo as a JPG no larger than MAX_SIDE. */
async function toSmallJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) {
    throw new Error("This file can't be opened as a photo. Choose a JPG or PNG photo.");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (context) {
    // JPG has no transparency, so clear areas become white, not black.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  }
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!context || !blob) throw new Error("Could not prepare this photo. Try another one.");
  return blob;
}

/** Turns a chosen photo into something the server accepts, shrinking or converting it if needed. */
export async function preparePhoto(file: File): Promise<string> {
  if (file.size > MAX_ORIGINAL_BYTES) {
    throw new Error("This photo is larger than 30 MB. Choose a smaller one.");
  }
  const isReady = ACCEPTED_TYPES.includes(file.type) && file.size <= MAX_UPLOAD_BYTES;
  return readAsDataUrl(isReady ? file : await toSmallJpeg(file));
}
