"use client";

import { Button } from "@/components/ui/button";
import { Loader2, ImageIcon, AlertCircle, RotateCcw } from "lucide-react";
import { useTryOn } from "@/lib/context/TryOnContext";
import { MobileWardrobe } from "@/components/MobileWardrobe";
import { Gallery } from "@/components/Gallery";

export function ResultSection() {
    const {
        isGenerating,
        generationStatus,
        result,
        error,
        canGenerate,
        generate,
        userPhotoPreview,
        currentImageUrl,
        isUsingGeneratedImage,
        selectedItemIds,
        wardrobeItems,
        hasSelectionChanged,
        resetToOriginal,
    } = useTryOn();


    // Determine what to show in the result area
    const renderResultContent = () => {
        // Error state
        if (error) {
            return (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-red-500">
                    <AlertCircle className="h-12 w-12" />
                    <span className="text-sm font-medium text-center px-4">{error}</span>
                </div>
            );
        }

        // Loading state
        if (isGenerating) {
            return (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-[#A68A64]/50">
                    <Loader2 className="h-12 w-12 animate-spin" />
                    <span className="text-sm font-medium">{generationStatus || "Generating..."}</span>
                </div>
            );
        }

        // Result state (with optional new selection overlay)
        if (result?.imageUrl || isUsingGeneratedImage) {
            const displayUrl = result?.imageUrl || currentImageUrl;
            return (
                <div className="absolute inset-0 flex h-full w-full items-center justify-center p-4">
                    <img
                        src={displayUrl!}
                        alt="Generated try-on result"
                        className={`max-h-full max-w-full rounded-2xl shadow-sm transition-opacity duration-300 ${hasSelectionChanged ? 'opacity-30' : ''}`}
                    />
                    {/* Overlay with new selection */}
                    {hasSelectionChanged && selectedItemIds.length > 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                            <div className="relative h-48 w-48">
                                {wardrobeItems
                                    .filter(item => selectedItemIds.includes(item.id))
                                    .map((item, index, array) => {
                                        const count = array.length;
                                        let rotation = '0deg';
                                        let translateX = '0px';
                                        let translateY = '0px';
                                        let zIndex = index;

                                        if (count === 2) {
                                            rotation = index === 0 ? '-8deg' : '8deg';
                                            translateX = index === 0 ? '-55px' : '55px';
                                            translateY = '0px';
                                        } else if (count === 3) {
                                            if (index === 0) {
                                                rotation = '-15deg';
                                                translateX = '-80px';
                                                translateY = '10px';
                                                zIndex = 0;
                                            } else if (index === 1) {
                                                rotation = '0deg';
                                                translateX = '0px';
                                                translateY = '-15px';
                                                zIndex = 2;
                                            } else {
                                                rotation = '15deg';
                                                translateX = '80px';
                                                translateY = '10px';
                                                zIndex = 1;
                                            }
                                        }

                                        return (
                                            <div
                                                key={item.id}
                                                className="absolute left-1/2 top-1/2 h-28 w-28 overflow-hidden rounded-xl border-4 border-white bg-white shadow-lg transition-all duration-300 hover:scale-110 hover:z-50 hover:rotate-0"
                                                style={{
                                                    transform: `translate(calc(-50% + ${translateX}), calc(-50% + ${translateY})) rotate(${rotation})`,
                                                    zIndex
                                                }}
                                            >
                                                <img
                                                    src={item.previewUrl}
                                                    alt="Selected item"
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                        );
                                    })}
                            </div>
                            <p className="text-sm font-medium text-neutral-600 bg-white/80 px-4 py-2 rounded-full backdrop-blur-sm">
                                New selection ready to generate
                            </p>
                        </div>
                    )}
                </div>
            );
        }

        // Empty state
        return (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-neutral-300">
                {/* User photo background */}
                {userPhotoPreview && (
                    <div className="absolute inset-0 overflow-hidden rounded-3xl">
                        <img
                            src={userPhotoPreview}
                            alt="User background"
                            className="h-full w-full object-cover opacity-20 blur-[2px]"
                        />
                    </div>
                )}
                {selectedItemIds.length > 0 ? (
                    <div className="relative h-48 w-48 mb-4 z-10">
                        {wardrobeItems
                            .filter(item => selectedItemIds.includes(item.id))
                            .map((item, index, array) => {
                                const count = array.length;
                                let rotation = '0deg';
                                let translateX = '0px';
                                let translateY = '0px';
                                let zIndex = index;

                                if (count === 2) {
                                    // 2 items: fan out left and right
                                    rotation = index === 0 ? '-8deg' : '8deg';
                                    translateX = index === 0 ? '-55px' : '55px';
                                    translateY = '0px';
                                } else if (count === 3) {
                                    // 3 items: fan out left, center, right
                                    if (index === 0) { // Left
                                        rotation = '-15deg';
                                        translateX = '-80px';
                                        translateY = '10px';
                                        zIndex = 0;
                                    } else if (index === 1) { // Center
                                        rotation = '0deg';
                                        translateX = '0px';
                                        translateY = '-15px';
                                        zIndex = 2;
                                    } else { // Right
                                        rotation = '15deg';
                                        translateX = '80px';
                                        translateY = '10px';
                                        zIndex = 1;
                                    }
                                }

                                return (
                                    <div
                                        key={item.id}
                                        className="absolute left-1/2 top-1/2 h-28 w-28 overflow-hidden rounded-xl border-4 border-white bg-white shadow-lg transition-all duration-300 hover:scale-110 hover:z-50 hover:rotate-0"
                                        style={{
                                            transform: `translate(calc(-50% + ${translateX}), calc(-50% + ${translateY})) rotate(${rotation})`,
                                            zIndex
                                        }}
                                    >
                                        <img
                                            src={item.previewUrl}
                                            alt="Selected item"
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                );
                            })}
                    </div>
                ) : (
                    <ImageIcon className="h-16 w-16 relative z-10" />
                )}
                <div className="text-center z-10 relative">
                    <p className="text-sm font-medium text-neutral-400">Your AI Try-On will appear here</p>
                    <p className="text-xs text-neutral-400 mt-1">
                        {!userPhotoPreview
                            ? "Upload your photo to get started"
                            : selectedItemIds.length === 0
                                ? "Select clothing items from your wardrobe"
                                : "Click Generate Look to see the result"}
                    </p>
                </div>
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="space-y-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-neutral-900">
                        Your AI Try-On
                    </h3>
                    <div className="flex items-center gap-2">
                        {/* Reset button - only show when using generated image */}
                        {isUsingGeneratedImage && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={resetToOriginal}
                                className="gap-2 text-neutral-600 hover:text-neutral-900"
                            >
                                <RotateCcw className="h-4 w-4" />
                                <span className="hidden sm:inline">Reset</span>
                            </Button>
                        )}
                        {/* Gallery - desktop only */}
                        <div className="hidden md:block">
                            <Gallery />
                        </div>
                        {/* Mobile wardrobe */}
                        <div className="md:hidden">
                            <MobileWardrobe />
                        </div>
                    </div>
                </div>
                <div className={`relative flex-1 min-h-[400px] md:min-h-[550px] w-full overflow-hidden rounded-3xl ${(result?.imageUrl || isUsingGeneratedImage) ? 'bg-white' : 'bg-[#F5F0E6]'}`}>
                    {renderResultContent()}
                </div>
            </div>

            <Button
                onClick={generate}
                disabled={!canGenerate || isGenerating}
                className="h-12 w-full rounded-xl bg-[#1a3a2f] text-white hover:bg-[#142e24] disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isGenerating ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                    </>
                ) : !userPhotoPreview && !isUsingGeneratedImage ? (
                    "Upload Photo to Start"
                ) : selectedItemIds.length === 0 ? (
                    "Select Items to Generate"
                ) : (
                    "Generate Look"
                )}
            </Button>
        </div>
    );
}
