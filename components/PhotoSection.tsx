"use client";

import { Plus, Upload, X, Check, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState, useRef, ChangeEvent, useEffect } from "react";

const INITIAL_CLOTHING_ITEMS: { id: number; src: string; alt: string; color: string }[] = [];

export function PhotoSection() {
    const [userPhoto, setUserPhoto] = useState<string | null>(null);
    const [wardrobeItems, setWardrobeItems] = useState(INITIAL_CLOTHING_ITEMS);

    // Selection State
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    // Delete State
    const [itemToDelete, setItemToDelete] = useState<number | null>(null);

    const userPhotoInputRef = useRef<HTMLInputElement>(null);
    const wardrobeInputRef = useRef<HTMLInputElement>(null);

    const handleUserPhotoClick = () => {
        userPhotoInputRef.current?.click();
    };

    const handleWardrobeUploadClick = () => {
        wardrobeInputRef.current?.click();
    };

    const handleUserPhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setUserPhoto(imageUrl);
        }
    };

    const handleWardrobeItemChange = (e: ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            const newItems = Array.from(files).map(file => ({
                id: Date.now() + Math.random(), // Ensure unique IDs for multiple files
                src: URL.createObjectURL(file),
                alt: "Uploaded Item",
                color: "bg-neutral-50"
            }));
            setWardrobeItems(prev => [...prev, ...newItems]);
        }
    };

    // Selection Logic
    const handleItemClick = (id: number) => {
        toggleSelection(id);
    };

    const toggleSelection = (id: number) => {
        setSelectedItems(prev => {
            if (prev.includes(id)) {
                return prev.filter(item => item !== id);
            } else {
                if (prev.length >= 3) return prev;
                return [...prev, id];
            }
        });
    };

    // Delete Logic
    const handleDeleteClick = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        setItemToDelete(id);
    };

    const confirmDelete = () => {
        if (itemToDelete) {
            setWardrobeItems(prev => prev.filter(item => item.id !== itemToDelete));
            setSelectedItems(prev => prev.filter(id => id !== itemToDelete));
            setItemToDelete(null);
        }
    };

    return (
        <div className="flex flex-col gap-3 relative">
            {/* Hidden Inputs */}
            <input
                type="file"
                ref={userPhotoInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleUserPhotoChange}
            />
            <input
                type="file"
                ref={wardrobeInputRef}
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleWardrobeItemChange}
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

            {/* User Photo Section */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-neutral-900">Your Photo</h3>
                <button
                    onClick={handleUserPhotoClick}
                    className="group relative aspect-square w-full max-w-[200px] overflow-hidden rounded-2xl bg-neutral-100 transition-all hover:ring-4 hover:ring-[#A68A64]/20 focus:outline-none focus:ring-4 focus:ring-[#A68A64]/40"
                >
                    {userPhoto ? (
                        <img
                            src={userPhoto}
                            alt="User"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-neutral-200 text-neutral-400">
                            <span className="text-sm">User Photo</span>
                        </div>
                    )}

                    {!userPhoto && (
                        <img
                            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000&auto=format&fit=crop"
                            alt="User Placeholder"
                            className="h-full w-full object-cover opacity-50 transition-transform duration-500 group-hover:scale-110"
                        />
                    )}

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                        <div className="rounded-full bg-white/20 p-3 text-white backdrop-blur-md">
                            <Upload className="h-6 w-6" />
                        </div>
                        <span className="text-sm font-medium text-white">Change Photo</span>
                    </div>
                </button>
            </div>

            {/* Upload Clothes Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-neutral-900">
                        Your Wardrobe
                    </h3>
                    {selectedItems.length > 0 && (
                        <span className="text-sm font-medium text-[#A68A64]">
                            {selectedItems.length} / 3 Selected
                        </span>
                    )}
                </div>
                <div className="grid grid-cols-4 gap-2">
                    <button
                        onClick={handleWardrobeUploadClick}
                        className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-neutral-200 bg-neutral-50 text-sm font-medium text-neutral-600 transition-colors hover:border-neutral-300 hover:bg-neutral-100"
                    >
                        <Upload className="h-5 w-5" />
                        <span>Upload</span>
                    </button>
                    {wardrobeItems.map((item) => {
                        const isSelected = selectedItems.includes(item.id);
                        return (
                            <div
                                key={item.id}
                                onClick={() => handleItemClick(item.id)}
                                className={`relative aspect-square overflow-hidden rounded-xl border transition-all cursor-pointer group
                                    ${isSelected
                                        ? 'border-[#A68A64] ring-2 ring-[#A68A64] ring-offset-2'
                                        : 'border-neutral-100 hover:border-neutral-300'
                                    } 
                                    ${item.color} shadow-sm`}
                            >
                                {/* In a real app we would check if src is a blob url or relative path */}
                                {item.src.startsWith('blob:') ? (
                                    <img src={item.src} alt={item.alt} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full bg-neutral-100" />
                                )}

                                {/* Selection Indicator */}
                                {isSelected && (
                                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#A68A64]/20 backdrop-blur-[1px]">
                                        <div className="rounded-full bg-[#A68A64] p-1.5 text-white shadow-sm">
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
        </div>
    );
}
