import { Header } from "@/components/Header";
import { VirtualTryOn } from "@/components/VirtualTryOn";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-[#F3EFE7] pb-8 font-sans flex flex-col">
      <Header />
      <main className="flex-1 flex w-full items-center justify-center px-4 pt-4 pb-8">
        <VirtualTryOn />
      </main>
      <Footer />
    </div>
  );
}
