import { User } from "lucide-react";
import Link from "next/link";

export function Header() {
    return (
        <header className="flex w-full items-center justify-between px-8 py-4">
            <div className="flex-1" /> {/* Spacer for centering */}
            <div className="flex items-center justify-center">
                <h1 className="text-2xl font-serif tracking-wide text-[#4A3728]">
                    DRESSCODE<span className="text-[#8BA888]">🌿</span>
                </h1>
            </div>
            <div className="flex flex-1 items-center justify-end gap-6 text-[#4A3728]">
                {/* Links removed as per request */}
            </div>
        </header>
    );
}
