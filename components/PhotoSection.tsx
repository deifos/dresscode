"use client";

import { Check, Trash2, Camera, Plus } from "lucide-react";
import { useRef, useState, useEffect, ChangeEvent } from "react";
import { toast } from "sonner";
import { useTryOn } from "@/lib/context/TryOnContext";
import { ImageSourcePicker } from "@/components/ImageSourcePicker";
import { CameraCapture } from "@/components/CameraCapture";
import { validateImageDimensions, MIN_IMAGE_DIMENSION, getFileHash } from "@/lib/services/storage";

export function UserPhotoUploader() {
    const { userPhotoPreview, setUserPhoto } = useTryOn();
    const userPhotoInputRef = useRef<HTMLInputElement>(null);
    const [showSourcePicker, setShowSourcePicker] = useState(false);
    const [showCamera, setShowCamera] = useState(false);

    const handleClick = () => {
        setShowSourcePicker(true);
    };

    const handleSelectUpload = () => {
        setShowSourcePicker(false);
        userPhotoInputRef.current?.click();
    };

    const handleSelectCamera = () => {
        setShowSourcePicker(false);
        setShowCamera(true);
    };

    const handleCameraCapture = async (file: File) => {
        const { valid, dimensions } = await validateImageDimensions(file);
        if (!valid) {
            toast.error(`Image too small (${dimensions.width}×${dimensions.height}). Minimum size is ${MIN_IMAGE_DIMENSION}×${MIN_IMAGE_DIMENSION} pixels.`);
            setShowCamera(false);
            return;
        }
        setUserPhoto(file);
        setShowCamera(false);
    };

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const { valid, dimensions } = await validateImageDimensions(file);
            if (!valid) {
                toast.error(`Image too small (${dimensions.width}×${dimensions.height}). Minimum size is ${MIN_IMAGE_DIMENSION}×${MIN_IMAGE_DIMENSION} pixels.`);
                e.target.value = "";
                return;
            }
            setUserPhoto(file);
        }
        e.target.value = "";
    };

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-neutral-900">Your Photo</h3>
            <input
                type="file"
                ref={userPhotoInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
            />
            <button
                onClick={handleClick}
                className="group relative aspect-[9/16] w-full max-w-[200px] overflow-hidden rounded-2xl bg-neutral-100 transition-all hover:ring-4 hover:ring-[#A68A64]/20 focus:outline-none focus:ring-4 focus:ring-[#A68A64]/40"
            >
                {userPhotoPreview ? (
                    <img
                        src={userPhotoPreview}
                        alt="User"
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-neutral-200 text-neutral-400">
                        <span className="text-sm">User Photo</span>
                    </div>
                )}

                {!userPhotoPreview && (
                    <img
                        src="/image-demo/bg-user-image.png"
                        alt="User Placeholder"
                        className="h-full w-full object-cover opacity-50 transition-transform duration-500 group-hover:scale-110"
                    />
                )}

                {/* Hover Overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                    <div className="rounded-full bg-white/20 p-3 text-white backdrop-blur-md">
                        <Camera className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium text-white">
                        {userPhotoPreview ? "Change Photo" : "Add Photo"}
                    </span>
                </div>
            </button>

            {/* Source Picker Modal */}
            {showSourcePicker && (
                <ImageSourcePicker
                    title="Your Photo"
                    onSelectUpload={handleSelectUpload}
                    onSelectCamera={handleSelectCamera}
                    onClose={() => setShowSourcePicker(false)}
                />
            )}

            {/* Camera Capture */}
            {showCamera && (
                <CameraCapture
                    facingMode="user"
                    onCapture={handleCameraCapture}
                    onClose={() => setShowCamera(false)}
                />
            )}
        </div>
    );
}

export function WardrobeGrid() {
    const {
        wardrobeItems,
        selectedItemIds,
        addWardrobeItems,
        removeWardrobeItem,
        toggleItemSelection,
    } = useTryOn();

    const [itemToDelete, setItemToDelete] = useState<number | null>(null);
    const [showSourcePicker, setShowSourcePicker] = useState(false);
    const [showCamera, setShowCamera] = useState(false);
    const [existingHashes, setExistingHashes] = useState<Set<string>>(new Set());
    const wardrobeInputRef = useRef<HTMLInputElement>(null);

    // Compute hashes for existing wardrobe items
    useEffect(() => {
        const computeHashes = async () => {
            const hashes = new Set<string>();
            for (const item of wardrobeItems) {
                const hash = await getFileHash(item.file);
                hashes.add(hash);
            }
            setExistingHashes(hashes);
        };
        computeHashes();
    }, [wardrobeItems]);

    const handleAddClick = () => {
        setShowSourcePicker(true);
    };

    const handleSelectUpload = () => {
        setShowSourcePicker(false);
        wardrobeInputRef.current?.click();
    };

    const handleSelectCamera = () => {
        setShowSourcePicker(false);
        setShowCamera(true);
    };

    const handleCameraCapture = async (file: File) => {
        const { valid, dimensions } = await validateImageDimensions(file);
        if (!valid) {
            toast.error(`Image too small (${dimensions.width}×${dimensions.height}). Minimum size is ${MIN_IMAGE_DIMENSION}×${MIN_IMAGE_DIMENSION} pixels.`);
            setShowCamera(false);
            return;
        }

        const hash = await getFileHash(file);
        if (existingHashes.has(hash)) {
            toast.error("This image is already in your wardrobe.");
            setShowCamera(false);
            return;
        }

        addWardrobeItems([file]);
        setShowCamera(false);
    };

    const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            const validFiles: File[] = [];
            const invalidFiles: { name: string; width: number; height: number }[] = [];
            const duplicateFiles: string[] = [];
            const newHashes = new Set(existingHashes);

            for (const file of Array.from(files)) {
                const { valid, dimensions } = await validateImageDimensions(file);
                if (!valid) {
                    invalidFiles.push({ name: file.name, width: dimensions.width, height: dimensions.height });
                    continue;
                }

                const hash = await getFileHash(file);
                if (existingHashes.has(hash) || newHashes.has(hash)) {
                    duplicateFiles.push(file.name);
                    continue;
                }

                newHashes.add(hash);
                validFiles.push(file);
            }

            if (invalidFiles.length > 0) {
                const names = invalidFiles.map(f => `${f.name} (${f.width}×${f.height})`).join(", ");
                toast.error(`${invalidFiles.length} image(s) too small: ${names}. Minimum size is ${MIN_IMAGE_DIMENSION}×${MIN_IMAGE_DIMENSION} pixels.`);
            }

            if (duplicateFiles.length > 0) {
                toast.error(`${duplicateFiles.length} duplicate image(s) skipped: ${duplicateFiles.join(", ")}`);
            }

            if (validFiles.length > 0) {
                addWardrobeItems(validFiles);
            }
        }
        e.target.value = "";
    };

    const handleItemClick = (id: number) => {
        toggleItemSelection(id);
    };

    const handleDeleteClick = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        setItemToDelete(id);
    };

    const confirmDelete = () => {
        if (itemToDelete) {
            removeWardrobeItem(itemToDelete);
            setItemToDelete(null);
        }
    };

    return (
        <div className="space-y-4 relative">
            <input
                type="file"
                ref={wardrobeInputRef}
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleFileChange}
            />

            {/* Confirmation Modal */}
            {itemToDelete && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm rounded-3xl">
                    <div className="w-64 rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5">
                        <h4 className="mb-2 text-lg font-semibold text-neutral-900">Delete Item?</h4>
                        <p className="mb-6 text-sm text-neutral-500">This action cannot be undone.</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setItemToDelete(null)}
                                className="flex-1 rounded-lg bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-neutral-900">
                    Your Wardrobe
                </h3>
                {selectedItemIds.length > 0 && (
                    <span className="text-sm font-medium text-[#A68A64]">
                        {selectedItemIds.length} / 3 Selected
                    </span>
                )}
            </div>
            <div className="max-h-[280px] overflow-y-auto pr-1">
            <div className="grid grid-cols-4 gap-2">
                <button
                    onClick={handleAddClick}
                    className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-neutral-200 bg-neutral-50 text-sm font-medium text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-neutral-100"
                >
                    <Plus className="h-5 w-5" />
                    <span>Add</span>
                </button>
                {wardrobeItems.map((item) => {
                    const isSelected = selectedItemIds.includes(item.id);
                    return (
                        <div
                            key={item.id}
                            onClick={() => handleItemClick(item.id)}
                            className={`relative aspect-square overflow-hidden rounded-xl border transition-all cursor-pointer group
                                ${isSelected
                                    ? 'border-[#A68A64] ring-2 ring-[#A68A64] ring-offset-2'
                                    : 'border-neutral-100 hover:border-neutral-300'
                                }
                                bg-neutral-50 shadow-sm`}
                        >
                            <img
                                src={item.previewUrl}
                                alt="Clothing item"
                                className="h-full w-full object-cover"
                            />

                            {/* Selection Indicator */}
                            {isSelected && (
                                <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
                                    <div className="rounded-full bg-[#A68A64] p-2 text-white shadow-lg ring-2 ring-white">
                                        <Check className="h-4 w-4" />
                                    </div>
                                </div>
                            )}

                            {/* Delete Button */}
                            <button
                                onClick={(e) => handleDeleteClick(e, item.id)}
                                className="absolute top-1 right-1 z-20 rounded-full bg-white p-1.5 text-neutral-500 shadow-sm transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    );
                })}
            </div>
            </div>

            {/* Source Picker Modal */}
            {showSourcePicker && (
                <ImageSourcePicker
                    title="Add Clothing"
                    onSelectUpload={handleSelectUpload}
                    onSelectCamera={handleSelectCamera}
                    onClose={() => setShowSourcePicker(false)}
                />
            )}

            {/* Camera Capture */}
            {showCamera && (
                <CameraCapture
                    facingMode="environment"
                    onCapture={handleCameraCapture}
                    onClose={() => setShowCamera(false)}
                />
            )}
        </div>
    );
}

export function PhotoSection() {
    return (
        <div className="flex flex-col gap-3 relative">
            <UserPhotoUploader />
            <WardrobeGrid />
        </div>
    );
}
