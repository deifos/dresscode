"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import {
  generateTryOn,
  TryOnResult,
  QueueUpdate,
} from "@/lib/services/tryon";

export interface WardrobeItem {
  id: number;
  file: File;
  previewUrl: string;
}

export interface TryOnState {
  // User photo
  userPhoto: File | null;
  userPhotoPreview: string | null;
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
}

export interface TryOnContextValue extends TryOnState {
  setUserPhoto: (file: File | null) => void;
  addWardrobeItems: (files: File[]) => void;
  removeWardrobeItem: (id: number) => void;
  toggleItemSelection: (id: number) => void;
  generate: () => Promise<void>;
  canGenerate: boolean;
}

const TryOnContext = createContext<TryOnContextValue | null>(null);

export function TryOnProvider({ children }: { children: ReactNode }) {
  const [userPhoto, setUserPhotoState] = useState<File | null>(null);
  const [userPhotoPreview, setUserPhotoPreview] = useState<string | null>(null);
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [selectedItemIds, setSelectedItemIds] = useState<number[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<string | null>(null);
  const [result, setResult] = useState<TryOnResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasSelectionChanged, setHasSelectionChanged] = useState(false);

  const setUserPhoto = useCallback((file: File | null) => {
    // Revoke previous preview URL
    if (userPhotoPreview) {
      URL.revokeObjectURL(userPhotoPreview);
    }

    setUserPhotoState(file);
    setUserPhotoPreview(file ? URL.createObjectURL(file) : null);
  }, [userPhotoPreview]);

  const addWardrobeItems = useCallback((files: File[]) => {
    const newItems: WardrobeItem[] = files.map((file) => ({
      id: Date.now() + Math.random(),
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setWardrobeItems((prev) => [...prev, ...newItems]);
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
    // Mark selection as changed if we have a result
    if (result) {
      setHasSelectionChanged(true);
    }
  }, [result]);

  const canGenerate =
    userPhoto !== null && selectedItemIds.length > 0 && !isGenerating;

  const generate = useCallback(async () => {
    if (!userPhoto || selectedItemIds.length === 0) {
      setError("Please select a photo and at least one clothing item");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setResult(null);
    setGenerationStatus("Uploading images...");
    setHasSelectionChanged(false);

    try {
      const selectedClothingFiles = wardrobeItems
        .filter((item) => selectedItemIds.includes(item.id))
        .map((item) => item.file);

      const tryOnResult = await generateTryOn(
        {
          userPhoto,
          clothingItems: selectedClothingFiles,
        },
        (update: QueueUpdate) => {
          if (update.status === "IN_QUEUE") {
            setGenerationStatus("Waiting in queue...");
          } else if (update.status === "IN_PROGRESS") {
            const lastLog = update.logs?.[update.logs.length - 1];
            setGenerationStatus(lastLog?.message || "Generating your look...");
          }
        }
      );

      setResult(tryOnResult);
      setGenerationStatus(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate image");
      setGenerationStatus(null);
    } finally {
      setIsGenerating(false);
    }
  }, [userPhoto, selectedItemIds, wardrobeItems]);

  const value: TryOnContextValue = {
    userPhoto,
    userPhotoPreview,
    wardrobeItems,
    selectedItemIds,
    isGenerating,
    generationStatus,
    result,
    error,
    hasSelectionChanged,
    setUserPhoto,
    addWardrobeItems,
    removeWardrobeItem,
    toggleItemSelection,
    generate,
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
