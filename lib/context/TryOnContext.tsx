"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  ReactNode,
} from "react";
import {
  generateTryOn,
  generateTryOnFromUrl,
  TryOnResult,
  QueueUpdate,
} from "@/lib/services/tryon";
import {
  saveUserPhoto,
  loadUserPhoto,
  clearUserPhoto,
  saveWardrobeItems,
  loadWardrobeItems,
  saveToGallery,
  loadGallery,
  GalleryItem,
} from "@/lib/services/storage";

export interface WardrobeItem {
  id: number;
  file: File;
  previewUrl: string;
  hash?: string;
}

export interface TryOnState {
  // User photo (original)
  userPhoto: File | null;
  userPhotoPreview: string | null;
  // Current image being used for generation (could be generated result)
  currentImageUrl: string | null;
  isUsingGeneratedImage: boolean;
  // Wardrobe
  wardrobeItems: WardrobeItem[];
  selectedItemIds: number[];
  // Generation state
  isGenerating: boolean;
  generationStatus: string | null;
  result: TryOnResult | null;
  error: string | null;
  // Track if selection changed since last generation
  hasSelectionChanged: boolean;
  // Loading state for initial data
  isLoading: boolean;
  // Gallery
  gallery: GalleryItem[];
}

export interface TryOnContextValue extends TryOnState {
  setUserPhoto: (file: File | null) => void;
  addWardrobeItems: (files: File[]) => void;
  removeWardrobeItem: (id: number) => void;
  toggleItemSelection: (id: number) => void;
  generate: () => Promise<void>;
  resetToOriginal: () => void;
  refreshGallery: () => void;
  setGalleryImageAsBase: (imageUrl: string) => void;
  canGenerate: boolean;
}

const TryOnContext = createContext<TryOnContextValue | null>(null);

export function TryOnProvider({ children }: { children: ReactNode }) {
  const [userPhoto, setUserPhotoState] = useState<File | null>(null);
  const [userPhotoPreview, setUserPhotoPreview] = useState<string | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);
  const [isUsingGeneratedImage, setIsUsingGeneratedImage] = useState(false);
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [selectedItemIds, setSelectedItemIds] = useState<number[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<string | null>(null);
  const [result, setResult] = useState<TryOnResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSelectionChanged, setHasSelectionChanged] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);

  // Track if initial load is complete to avoid saving during load
  const isInitializedRef = useRef(false);
  // Track object URLs created during initial load for cleanup
  const initialObjectUrlsRef = useRef<string[]>([]);

  // Load saved data on mount
  useEffect(() => {
    const loadSavedData = () => {
      try {
        // Load user photo
        const savedUserPhoto = loadUserPhoto();
        if (savedUserPhoto) {
          setUserPhotoState(savedUserPhoto);
          const previewUrl = URL.createObjectURL(savedUserPhoto);
          initialObjectUrlsRef.current.push(previewUrl);
          setUserPhotoPreview(previewUrl);
          setCurrentImageUrl(previewUrl); // Reuse same URL
        }

        // Load wardrobe items
        const savedWardrobeItems = loadWardrobeItems();
        if (savedWardrobeItems.length > 0) {
          const items: WardrobeItem[] = savedWardrobeItems.map((item) => {
            const previewUrl = URL.createObjectURL(item.file);
            initialObjectUrlsRef.current.push(previewUrl);
            return {
              id: item.id,
              file: item.file,
              previewUrl,
            };
          });
          setWardrobeItems(items);
        }

        // Load gallery
        setGallery(loadGallery());
      } catch (err) {
        console.error("Failed to load saved data:", err);
      } finally {
        setIsLoading(false);
        isInitializedRef.current = true;
      }
    };

    loadSavedData();

    // Cleanup object URLs on unmount
    return () => {
      initialObjectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Save user photo when it changes
  useEffect(() => {
    if (!isInitializedRef.current) return;

    if (userPhoto) {
      saveUserPhoto(userPhoto);
    } else {
      clearUserPhoto();
    }
  }, [userPhoto]);

  // Save wardrobe items when they change
  useEffect(() => {
    if (!isInitializedRef.current) return;

    const itemsToSave = wardrobeItems.map((item) => ({
      id: item.id,
      file: item.file,
    }));
    saveWardrobeItems(itemsToSave);
  }, [wardrobeItems]);

  const setUserPhoto = useCallback((file: File | null) => {
    // Revoke previous preview URL
    setUserPhotoPreview((prev) => {
      if (prev) {
        URL.revokeObjectURL(prev);
      }
      return file ? URL.createObjectURL(file) : null;
    });

    setUserPhotoState(file);

    // Reset to original when setting new user photo
    if (file) {
      setCurrentImageUrl(URL.createObjectURL(file));
      setIsUsingGeneratedImage(false);
      setResult(null);
      setHasSelectionChanged(false);
    } else {
      setCurrentImageUrl(null);
      setIsUsingGeneratedImage(false);
    }
  }, []);

  const addWardrobeItems = useCallback((files: File[]) => {
    const newItems: WardrobeItem[] = files.map((file) => ({
      id: Date.now() + Math.random(),
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setWardrobeItems((prev) => {
      // Limit to 20 items total
      const combined = [...prev, ...newItems];
      if (combined.length > 20) {
        // Remove oldest items and revoke their URLs
        const toRemove = combined.slice(0, combined.length - 20);
        toRemove.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        return combined.slice(-20);
      }
      return combined;
    });
  }, []);

  const removeWardrobeItem = useCallback((id: number) => {
    setWardrobeItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) {
        URL.revokeObjectURL(item.previewUrl);
      }
      return prev.filter((i) => i.id !== id);
    });
    setSelectedItemIds((prev) => prev.filter((itemId) => itemId !== id));
  }, []);

  const toggleItemSelection = useCallback((id: number) => {
    setSelectedItemIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((itemId) => itemId !== id);
      }
      // Max 3 items
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
    // Mark selection as changed if we have a result or are using a generated image
    if (result || isUsingGeneratedImage) {
      setHasSelectionChanged(true);
    }
  }, [result, isUsingGeneratedImage]);

  const resetToOriginal = useCallback(() => {
    if (userPhotoPreview) {
      setCurrentImageUrl(userPhotoPreview);
      setIsUsingGeneratedImage(false);
      setResult(null);
      setHasSelectionChanged(false);
      setSelectedItemIds([]);
    }
  }, [userPhotoPreview]);

  const refreshGallery = useCallback(() => {
    setGallery(loadGallery());
  }, []);

  const setGalleryImageAsBase = useCallback((imageUrl: string) => {
    setCurrentImageUrl(imageUrl);
    setIsUsingGeneratedImage(true);
    setResult(null);
    setHasSelectionChanged(false);
    setSelectedItemIds([]);
  }, []);

  const canGenerate =
    (userPhoto !== null || isUsingGeneratedImage) &&
    selectedItemIds.length > 0 &&
    !isGenerating;

  const generate = useCallback(async () => {
    if (selectedItemIds.length === 0) {
      setError("Please select at least one clothing item");
      return;
    }

    if (!userPhoto && !isUsingGeneratedImage) {
      setError("Please upload a photo first");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGenerationStatus("Uploading images...");
    setHasSelectionChanged(false);

    try {
      const selectedClothingFiles = wardrobeItems
        .filter((item) => selectedItemIds.includes(item.id))
        .map((item) => item.file);

      let tryOnResult: TryOnResult;

      const onQueueUpdate = (update: QueueUpdate) => {
        if (update.status === "IN_QUEUE") {
          setGenerationStatus("Waiting in queue...");
        } else if (update.status === "IN_PROGRESS") {
          const lastLog = update.logs?.[update.logs.length - 1];
          setGenerationStatus(lastLog?.message || "Generating your look...");
        }
      };

      // If we're using a generated image, use the URL directly
      if (isUsingGeneratedImage && currentImageUrl) {
        tryOnResult = await generateTryOnFromUrl(
          {
            imageUrl: currentImageUrl,
            clothingItems: selectedClothingFiles,
          },
          onQueueUpdate
        );
      } else if (userPhoto) {
        // Use the original user photo file
        tryOnResult = await generateTryOn(
          {
            userPhoto,
            clothingItems: selectedClothingFiles,
          },
          onQueueUpdate
        );
      } else {
        throw new Error("No image available for generation");
      }

      setResult(tryOnResult);
      setGenerationStatus(null);

      // Update current image to the generated one
      setCurrentImageUrl(tryOnResult.imageUrl);
      setIsUsingGeneratedImage(true);

      // Save to gallery
      saveToGallery(tryOnResult.imageUrl);
      setGallery(loadGallery());

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate image");
      setGenerationStatus(null);
    } finally {
      setIsGenerating(false);
    }
  }, [userPhoto, selectedItemIds, wardrobeItems, isUsingGeneratedImage, currentImageUrl]);

  const value: TryOnContextValue = {
    userPhoto,
    userPhotoPreview,
    currentImageUrl,
    isUsingGeneratedImage,
    wardrobeItems,
    selectedItemIds,
    isGenerating,
    generationStatus,
    result,
    error,
    hasSelectionChanged,
    isLoading,
    gallery,
    setUserPhoto,
    addWardrobeItems,
    removeWardrobeItem,
    toggleItemSelection,
    generate,
    resetToOriginal,
    refreshGallery,
    setGalleryImageAsBase,
    canGenerate,
  };

  return (
    <TryOnContext.Provider value={value}>{children}</TryOnContext.Provider>
  );
}

export function useTryOn() {
  const context = useContext(TryOnContext);
  if (!context) {
    throw new Error("useTryOn must be used within a TryOnProvider");
  }
  return context;
}
