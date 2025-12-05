import { Header } from "@/components/Header";
import { VirtualTryOn } from "@/components/VirtualTryOn";

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-[#F3EFE7] pb-8 font-sans">
      <Header />
      <main className="flex w-full items-center justify-center px-4 pt-4">
        <VirtualTryOn />
      </main>
    </div>
  );
}
