"use client";

import { fal } from "@/lib/fal";

export interface TryOnInput {
  userPhoto: File;
  clothingItems: File[];
  prompt?: string;
}

export interface TryOnFromUrlInput {
  imageUrl: string;
  clothingItems: File[];
  prompt?: string;
}

export interface TryOnResult {
  imageUrl: string;
  requestId: string;
}

export type QueueStatus = "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED";

export interface QueueUpdate {
  status: QueueStatus;
  logs?: { message: string }[];
}

/**
 * Uploads a file to fal.ai storage and returns the URL
 */
export async function uploadImage(file: File): Promise<string> {
  const url = await fal.storage.upload(file);
  return url;
}

/**
 * Uploads multiple files in parallel
 */
export async function uploadImages(files: File[]): Promise<string[]> {
  const uploadPromises = files.map((file) => uploadImage(file));
  return Promise.all(uploadPromises);
}

/**
 * Builds a dynamic prompt based on the number of clothing items
 */
function buildPrompt(clothingCount: number): string {
  // Build clothing references: @Image2, @Image3, etc.
  const clothingRefs = Array.from(
    { length: clothingCount },
    (_, i) => `@Image${i + 2}`
  ).join(", ");

  return `Dress the model in @Image1 with the provided clothing items on ${clothingRefs}. Keep the model's face, pose, and body exactly the same. Only change the clothes to match the provided garments. Do not change anything else.`;
}

/**
 * Generates a virtual try-on image using fal.ai Kling Image O1 model
 */
export async function generateTryOn(
  input: TryOnInput,
  onQueueUpdate?: (update: QueueUpdate) => void
): Promise<TryOnResult> {
  // Upload all images in parallel - user photo first, then clothing items
  const allFiles = [input.userPhoto, ...input.clothingItems];
  const imageUrls = await uploadImages(allFiles);

  // Build prompt with dynamic image references
  const prompt = input.prompt || buildPrompt(input.clothingItems.length);

  const result = await fal.subscribe("fal-ai/kling-image/o1", {
    input: {
      prompt,
      image_urls: imageUrls,
      aspect_ratio: "9:16",
      num_images: 1,
      output_format: "png",
      resolution: "1K",
    },
    logs: true,
    onQueueUpdate: (update) => {
      if (onQueueUpdate) {
        onQueueUpdate({
          status: update.status as QueueStatus,
          logs: "logs" in update ? update.logs : undefined,
        });
      }
    },
  });

  // Extract the image URL from the result
  const data = result.data as { images?: { url: string }[] };
  const generatedImageUrl = data.images?.[0]?.url;

  if (!generatedImageUrl) {
    throw new Error("No image was generated");
  }

  return {
    imageUrl: generatedImageUrl,
    requestId: result.requestId,
  };
}

/**
 * Generates a virtual try-on image using an existing image URL (for iterative generation)
 */
export async function generateTryOnFromUrl(
  input: TryOnFromUrlInput,
  onQueueUpdate?: (update: QueueUpdate) => void
): Promise<TryOnResult> {
  // Upload clothing items only, use the existing URL for the base image
  const clothingUrls = await uploadImages(input.clothingItems);
  const imageUrls = [input.imageUrl, ...clothingUrls];

  // Build prompt with dynamic image references
  const prompt = input.prompt || buildPrompt(input.clothingItems.length);

  const result = await fal.subscribe("fal-ai/kling-image/o1", {
    input: {
      prompt,
      image_urls: imageUrls,
      aspect_ratio: "9:16",
      num_images: 1,
      output_format: "png",
      resolution: "1K",
    },
    logs: true,
    onQueueUpdate: (update) => {
      if (onQueueUpdate) {
        onQueueUpdate({
          status: update.status as QueueStatus,
          logs: "logs" in update ? update.logs : undefined,
        });
      }
    },
  });

  // Extract the image URL from the result
  const data = result.data as { images?: { url: string }[] };
  const generatedImageUrl = data.images?.[0]?.url;

  if (!generatedImageUrl) {
    throw new Error("No image was generated");
  }

  return {
    imageUrl: generatedImageUrl,
    requestId: result.requestId,
  };
}
