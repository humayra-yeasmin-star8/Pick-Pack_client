import type { Metadata } from "next"
import { getHomepageData } from "@/lib/homepage/api"
import { HomeUnavailable } from "@/components/home/home-unavailable"
import { HeroSection } from "@/components/home/hero-section"
import { HowItWorks } from "@/components/home/how-it-works"
import { ShopByCollection } from "@/components/home/shop-by-collection"
import { ProductSection } from "@/components/home/product-section"
import { ShopByStore } from "@/components/home/shop-by-store"
import { WhyPickPack } from "@/components/home/why-pick-pack"
import { Reveal } from "@/components/motion/reveal"

export const metadata: Metadata = {
  title: "PickAndPack | Fresh groceries, picked & packed",
  description:
    "Shop fresh groceries from trusted local stores across Bangladesh. Picked with care, packed for your day.",
}

export default async function HomePage() {
  const data = await getHomepageData()

  return (
    <div className="flex flex-col">
      <HeroSection banners={data.heroBanners} />

      <Reveal>
        <HowItWorks />
      </Reveal>

      {data.isUnavailable ? (
        <HomeUnavailable />
      ) : (
        <>
          <Reveal>
            <ShopByCollection collections={data.collections} />
          </Reveal>

          <Reveal>
            <ProductSection
              id="popular-products"
              eyebrow="Customer favorites"
              title="Popular Products"
              description="Well-rated picks from across our stores."
              products={data.popularProducts}
              viewAllHref="/shop?collection=top-rated"
              variant="default"
            />
          </Reveal>

          <Reveal>
            <ProductSection
              id="fresh-picks"
              eyebrow="From the market"
              title="Fresh Picks"
              description="Crisp fruits and vegetables, selected for quality and freshness."
              products={data.freshPicks}
              viewAllHref="/shop?category=fruits-vegetables"
              variant="fresh"
            />
          </Reveal>

          <Reveal>
            <ProductSection
              id="best-deals"
              eyebrow="Save more"
              title="Best Deals"
              description="Great prices on everyday essentials. Stock up and save in BDT."
              products={data.bestDeals}
              viewAllHref="/shop?collection=special-offers"
              variant="deals"
            />
          </Reveal>

          <Reveal>
            <ShopByStore stores={data.stores} />
          </Reveal>

          <Reveal>
            <ProductSection
              id="new-arrivals"
              eyebrow="Just in"
              title="New Arrivals"
              description="Freshly listed products, ready to be picked and packed for you."
              products={data.newArrivals}
              viewAllHref="/shop?collection=new-arrivals"
              variant="default"
            />
          </Reveal>
        </>
      )}

      <Reveal>
        <WhyPickPack items={data.whyPickPack} />
      </Reveal>
    </div>
  )
}
