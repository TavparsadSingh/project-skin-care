import type { Metadata } from "next";
import { RadiantHero } from "@/components/ui/radiant-hero";
import { ProductShelf } from "@/components/ui/skincare-product-shelf";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <RadiantHero />
      <ProductShelf />
    </>
  );
}
