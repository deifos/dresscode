"use client";

import { Camera, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImageSourcePickerProps {
  onSelectUpload: () => void;
  onSelectCamera: () => void;
  onClose: () => void;
  title?: string;
}

export function ImageSourcePicker({
  onSelectUpload,
  onSelectCamera,
  onClose,
  title = "Add Photo",
}: ImageSourcePickerProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md animate-in slide-in-from-bottom duration-300">
        <div className="mx-4 mb-4 overflow-hidden rounded-2xl bg-white">
          <div className="border-b p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8 text-neutral-500"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <button
              onClick={onSelectCamera}
              className="flex w-full items-center gap-4 rounded-xl bg-neutral-50 p-4 text-left transition-colors hover:bg-neutral-100"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1a3a2f] text-white">
                <Camera className="h-6 w-6" />
              </div>
              <div>
                <p className="font-medium text-neutral-900">Take Photo</p>
                <p className="text-sm text-neutral-500">Use your camera</p>
              </div>
            </button>
            <button
              onClick={onSelectUpload}
              className="flex w-full items-center gap-4 rounded-xl bg-neutral-50 p-4 text-left transition-colors hover:bg-neutral-100"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#A68A64] text-white">
                <Upload className="h-6 w-6" />
              </div>
              <div>
                <p className="font-medium text-neutral-900">Upload Photo</p>
                <p className="text-sm text-neutral-500">Choose from gallery</p>
              </div>
            </button>
          </div>
        </div>
        <button
          onClick={onClose}
          className="mx-4 mb-8 w-[calc(100%-2rem)] rounded-2xl bg-white p-4 font-medium text-neutral-900 transition-colors hover:bg-neutral-100"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
