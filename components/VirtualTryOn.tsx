import { PhotoSection } from "@/components/PhotoSection";
import { ResultSection } from "@/components/ResultSection";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Link from "next/link";

export function VirtualTryOn() {
    return (
        <Card className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between border-b px-6 py-4">
                <h2 className="text-xl font-semibold tracking-tight text-neutral-900">
                    <span className="font-bold">AI</span> VIRTUAL TRY-ON
                </h2>
                <div className="flex gap-6 text-sm text-neutral-500">
                    <Link href="#" className="hover:text-neutral-900">
                        Gallery
                    </Link>
                    <Link href="#" className="hover:text-neutral-900">
                        Profile
                    </Link>
                </div>
            </CardHeader>
            <CardContent className="grid gap-6 p-4 md:grid-cols-2">
                <PhotoSection />
                <ResultSection />
            </CardContent>
        </Card>
    );
}
