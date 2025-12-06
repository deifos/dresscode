const USER_PHOTO_KEY = "dresscode_user_photo";
const WARDROBE_KEY = "dresscode_wardrobe";
const MAX_WARDROBE_ITEMS = 20;

// Max dimensions for stored images (to reduce storage size)
const MAX_USER_PHOTO_SIZE = 800; // px
const MAX_WARDROBE_ITEM_SIZE = 400; // px
const JPEG_QUALITY = 0.7;

export interface StoredImage {
  id: number;
  dataUrl: string;
  name: string;
  type: string;
}

/**
 * Resize an image file to fit within max dimensions while maintaining aspect ratio
 */
async function resizeImage(file: File, maxSize: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    img.onload = () => {
      let { width, height } = img;

      // Calculate new dimensions
      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }
      }

      canvas.width = width;
      canvas.height = height;

      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        // Convert to JPEG for better compression
        const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
        resolve(dataUrl);
      } else {
        reject(new Error("Could not get canvas context"));
      }

      URL.revokeObjectURL(img.src);
    };

    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error("Failed to load image"));
    };

    img.src = URL.createObjectURL(file);
  });
}

/**
 * Convert a File to a base64 data URL (without resizing)
 */
export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Convert a base64 data URL back to a File
 */
export function dataUrlToFile(dataUrl: string, fileName: string, mimeType: string): File {
  const arr = dataUrl.split(",");
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);

  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  return new File([u8arr], fileName, { type: mimeType });
}

/**
 * Save user photo to localStorage (resized for storage efficiency)
 */
export async function saveUserPhoto(file: File): Promise<void> {
  try {
    const dataUrl = await resizeImage(file, MAX_USER_PHOTO_SIZE);
    const stored: StoredImage = {
      id: Date.now(),
      dataUrl,
      name: file.name,
      type: "image/jpeg",
    };
    localStorage.setItem(USER_PHOTO_KEY, JSON.stringify(stored));
  } catch (error) {
    console.error("Failed to save user photo to localStorage:", error);
  }
}

/**
 * Load user photo from localStorage
 */
export function loadUserPhoto(): File | null {
  try {
    const stored = localStorage.getItem(USER_PHOTO_KEY);
    if (!stored) return null;

    const data: StoredImage = JSON.parse(stored);
    return dataUrlToFile(data.dataUrl, data.name, data.type);
  } catch (error) {
    console.error("Failed to load user photo from localStorage:", error);
    return null;
  }
}

/**
 * Clear user photo from localStorage
 */
export function clearUserPhoto(): void {
  localStorage.removeItem(USER_PHOTO_KEY);
}

/**
 * Save wardrobe items to localStorage (resized for storage efficiency)
 */
export async function saveWardrobeItems(
  items: { id: number; file: File }[]
): Promise<void> {
  try {
    // Only keep the last MAX_WARDROBE_ITEMS
    const itemsToSave = items.slice(-MAX_WARDROBE_ITEMS);

    const storedItems: StoredImage[] = await Promise.all(
      itemsToSave.map(async (item) => ({
        id: item.id,
        dataUrl: await resizeImage(item.file, MAX_WARDROBE_ITEM_SIZE),
        name: item.file.name,
        type: "image/jpeg",
      }))
    );

    localStorage.setItem(WARDROBE_KEY, JSON.stringify(storedItems));
  } catch (error) {
    console.error("Failed to save wardrobe items to localStorage:", error);
  }
}

/**
 * Load wardrobe items from localStorage
 */
export function loadWardrobeItems(): { id: number; file: File }[] {
  try {
    const stored = localStorage.getItem(WARDROBE_KEY);
    if (!stored) return [];

    const data: StoredImage[] = JSON.parse(stored);
    return data.map((item) => ({
      id: item.id,
      file: dataUrlToFile(item.dataUrl, item.name, item.type),
    }));
  } catch (error) {
    console.error("Failed to load wardrobe items from localStorage:", error);
    return [];
  }
}

/**
 * Clear wardrobe items from localStorage
 */
export function clearWardrobeItems(): void {
  localStorage.removeItem(WARDROBE_KEY);
}

/**
 * Clear all stored data
 */
export function clearAllStorage(): void {
  clearUserPhoto();
  clearWardrobeItems();
}
