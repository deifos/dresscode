import { PhotoSection } from "@/components/PhotoSection";
import { ResultSection } from "@/components/ResultSection";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TryOnProvider } from "@/lib/context/TryOnContext";
import Link from "next/link";

export function VirtualTryOn() {
    return (
        <TryOnProvider>
            <Card className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl">
                <CardContent className="grid gap-6 p-4 md:grid-cols-2 md:p-6">
                    <div className="hidden md:block">
                        <PhotoSection />
                    </div>
                    <ResultSection />
                </CardContent>
            </Card>
        </TryOnProvider>
    );
}
