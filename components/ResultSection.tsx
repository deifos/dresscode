import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export function ResultSection() {
    return (
        <div className="flex flex-col gap-5">
            <div className="space-y-4 flex-1 flex flex-col">
                <h3 className="text-lg font-semibold text-neutral-900">
                    Your AI Try-On
                </h3>
                <div className="relative flex-1 min-h-[550px] w-full overflow-hidden rounded-3xl bg-[#F5F0E6]">
                    {/* Loading State / Result Placeholder */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-[#A68A64]/50">
                        <Loader2 className="h-12 w-12 animate-spin" />
                        <span className="text-sm font-medium">Generating...</span>
                    </div>
                </div>
            </div>

            <Button className="h-12 w-full rounded-xl bg-[#3E2723] text-white hover:bg-[#2D1B18]">
                Generate Look
            </Button>
        </div>
    );
}
