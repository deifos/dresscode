"use client";

import { useState } from "react";
import { Images, X, Download, Trash2, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useTryOn } from "@/lib/context/TryOnContext";
import { removeFromGallery } from "@/lib/services/storage";

function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function formatExpiresIn(timestamp: number): string {
  const expiresAt = timestamp + (72 * 60 * 60 * 1000);
  const remainingMs = expiresAt - Date.now();

  if (remainingMs <= 0) return "Expired";

  const hours = Math.floor(remainingMs / (60 * 60 * 1000));
  if (hours < 24) return `Expires in ${hours}h`;
  return `Expires in ${Math.floor(hours / 24)}d`;
}

export function Gallery() {
  const { gallery, refreshGallery, setGalleryImageAsBase } = useTryOn();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirm(id);
  };

  const confirmDelete = () => {
    if (deleteConfirm) {
      removeFromGallery(deleteConfirm);
      refreshGallery();
      setDeleteConfirm(null);
    }
  };

  const handleDownload = async (imageUrl: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dresscode_${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to download image:", error);
      toast.error("Failed to download image");
    }
  };

  const handleUseAsBase = (imageUrl: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setGalleryImageAsBase(imageUrl);
    setIsOpen(false);
  };

  return (
    <>
      {/* Gallery Trigger Button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="gap-2 border-neutral-300 bg-white hover:bg-neutral-50"
      >
        <Images className="h-4 w-4" />
        <span>Gallery</span>
        {gallery.length > 0 && (
          <span className="rounded-full bg-[#1a3a2f] px-2 py-0.5 text-xs text-white">
            {gallery.length}
          </span>
        )}
      </Button>

      {/* Gallery Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div>
                <h2 className="text-xl font-semibold text-neutral-900">Gallery</h2>
                <p className="text-sm text-neutral-500">
                  Your generated images (kept for 72 hours)
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-10 w-10 rounded-full"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Gallery Grid */}
            <div className="max-h-[60vh] overflow-y-auto p-6">
              {gallery.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-neutral-400">
                  <Images className="h-16 w-16 mb-4 opacity-50" />
                  <p className="text-lg font-medium">No images yet</p>
                  <p className="text-sm">Generated images will appear here</p>
                </div>
              ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {gallery.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedImage(item.imageUrl)}
                    className="group relative aspect-[9/16] cursor-pointer overflow-hidden rounded-xl bg-neutral-100 shadow-sm transition-all hover:shadow-lg hover:ring-2 hover:ring-[#A68A64]"
                  >
                    <img
                      src={item.imageUrl}
                      alt="Generated look"
                      className="h-full w-full object-cover"
                    />

                    {/* Overlay with actions */}
                    <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100">
                      {/* Top actions */}
                      <div className="flex justify-between p-2">
                        <button
                          onClick={(e) => handleUseAsBase(item.imageUrl, e)}
                          className="rounded-md bg-[#1a3a2f] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#142e24]"
                        >
                          Use
                        </button>
                        <div className="flex gap-1">
                          <button
                            onClick={(e) => handleDownload(item.imageUrl, e)}
                            className="rounded-full bg-white/90 p-2 text-neutral-700 transition-colors hover:bg-white"
                            title="Download"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteClick(item.id, e)}
                            className="rounded-full bg-white/90 p-2 text-red-600 transition-colors hover:bg-white"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Bottom info */}
                      <div className="p-3">
                        <div className="flex items-center gap-1 text-xs text-white/80">
                          <Clock className="h-3 w-3" />
                          <span>{formatTimeAgo(item.createdAt)}</span>
                          <span className="mx-1">•</span>
                          <span>{formatExpiresIn(item.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-neutral-900 mb-2">Delete Image?</h3>
            <p className="text-sm text-neutral-500 mb-6">
              This will permanently remove this image from your gallery. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirm(null)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmDelete}
                className="flex-1 bg-red-600 text-white hover:bg-red-700"
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox for selected image */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="absolute top-4 right-4 flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setGalleryImageAsBase(selectedImage);
                setSelectedImage(null);
                setIsOpen(false);
              }}
              className="bg-[#1a3a2f] text-white hover:bg-[#142e24]"
            >
              Use
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedImage(null)}
              className="h-10 w-10 rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
          <img
            src={selectedImage}
            alt="Full size"
            className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
