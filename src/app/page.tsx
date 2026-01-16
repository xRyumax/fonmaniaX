import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { BannerCarousel } from "@/components/banner-carousel"
import { StatsSection } from "@/components/stats-section"
import { ProductSection } from "@/components/product-section"
import { LocationSection } from "@/components/location-section"
import { NewsletterSection } from "@/components/newsletter-section"
import { Footer } from "@/components/footer"

export default function Home() {
  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 min-h-screen">
      <Header />
      <main className="space-y-12">
        <HeroSection />
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-purple-600/5 to-pink-600/5 blur-3xl"></div>
          <BannerCarousel />
        </div>
        <StatsSection />
        <div className="relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl"></div>
          <ProductSection />
        </div>
        <LocationSection />
        <div className="relative">
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-l from-orange-500/10 to-red-500/10 rounded-full blur-3xl"></div>
          <NewsletterSection />
        </div>
      </main>
      <Footer />
    </div>
  )
}
