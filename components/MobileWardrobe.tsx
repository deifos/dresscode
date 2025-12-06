"use client";

import { Shirt, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/components/ui/drawer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPhotoUploader, WardrobeGrid } from "@/components/PhotoSection";
import { useState } from "react";

export function MobileWardrobe() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <Drawer open={isOpen} onOpenChange={setIsOpen} noBodyStyles>
            <DrawerTrigger asChild>
                <Button
                    size="icon"
                    className="h-10 w-10 rounded-full bg-[#A68A64] shadow-lg hover:bg-[#8C7355] flex items-center justify-center transition-transform active:scale-95"
                >
                    <Shirt className="h-5 w-5 text-white" />
                </Button>
            </DrawerTrigger>
            <DrawerContent className="h-[85vh] rounded-t-[32px]">
                <DrawerHeader className="border-b px-6 py-4">
                    <DrawerTitle className="text-center font-serif text-2xl text-[#4A3728]">
                        Wardrobe & Photo
                    </DrawerTitle>
                    <DrawerDescription className="sr-only">
                        Upload your photo and select clothing items from your wardrobe
                    </DrawerDescription>
                </DrawerHeader>
                <div className="p-6 flex-1 overflow-y-auto bg-[#FDFBF7]">
                    <Tabs defaultValue="wardrobe" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-8 bg-[#F3EFE7] p-1 rounded-xl h-12">
                            <TabsTrigger
                                value="wardrobe"
                                className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
                            >
                                <Shirt className="h-4 w-4" />
                                Wardrobe
                            </TabsTrigger>
                            <TabsTrigger
                                value="photo"
                                className="flex items-center gap-2 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all"
                            >
                                <User className="h-4 w-4" />
                                My Photo
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="wardrobe" className="mt-0 focus-visible:outline-none">
                            <div className="pb-6">
                                <WardrobeGrid />
                            </div>
                        </TabsContent>

                        <TabsContent value="photo" className="mt-0 focus-visible:outline-none">
                            <div className="pb-6 flex justify-center">
                                <UserPhotoUploader />
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
                <div className="p-4 border-t bg-white">
                    <Button
                        onClick={() => setIsOpen(false)}
                        className="h-12 w-full rounded-xl bg-[#1a3a2f] text-white hover:bg-[#142e24]"
                    >
                        Ready
                    </Button>
                </div>
            </DrawerContent>
        </Drawer>
    );
}
