import Link from "next/link";
import { GitHubIcon, XIcon } from "@/components/icons";

export function Footer() {
    return (
        <footer className="w-full flex items-center justify-center py-6 border-t border-neutral-200 mt-auto">
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs">powered by
                <Link
                    className="text-neutral-400 hover:text-neutral-600 transition-colors"
                    href="https://fal.ai"
                    target="_blank"
                    title="Powered by FAL AI"
                >
                    FAL AI
                </Link>
                <span className="text-neutral-200">•</span>built by
                <Link
                    className="flex items-center gap-1.5 text-neutral-400 hover:text-neutral-600 transition-colors"
                    href="https://x.com/deifosv"
                    target="_blank"
                    title="Find me on X"
                >
                    <img
                        src="/vlad-pfp.jpg"
                        alt="Vlad"
                        className="w-5 h-5 rounded-full object-cover"
                    />
                    <span>Vlad</span>
                    <XIcon className="w-3 h-3" />
                </Link>
                <span className="text-neutral-200">•</span>
                <Link
                    className="hidden flex items-center gap-1.5 text-neutral-700 hover:text-[#A68A64] transition-colors font-medium bg-neutral-100 hover:bg-neutral-200 px-2 py-1 rounded-md"
                    href="https://github.com/deifos/picturemeai_nextjs"
                    target="_blank"
                    title="Clone this project"
                >
                    <GitHubIcon className="w-3.5 h-3.5" />
                    <span>Clone me</span>
                </Link>
            </div>
        </footer>
    );
}
