import CatalogBlock from "@/components/catalog/CatalogBlock";
import Hero from "@/components/home/Hero";
import CallbackCtaSection from "@/components/callback-cta-section";
import CustomOrderSection from "@/components/custom-order-section";
import HaulDirectionsSection from "@/components/haul-directions-section";
import ServicesSection from "@/components/services-section";
import { LoadingCatalogGridCards } from "@/components/global/loading-skeletons";
import { Suspense } from "react";

function CatalogFallback() {
  return (
    <section className="full-bleed bg-secondary" aria-hidden>
      <div className="page-container py-16 md:py-24">
        <LoadingCatalogGridCards count={3} />
      </div>
    </section>
  );
}

function HomePage() {
  return (
    <div data-page-shell="home">
      <Hero />
      <Suspense fallback={<CatalogFallback />}>
        <CatalogBlock />
      </Suspense>
      <ServicesSection />
      <HaulDirectionsSection />
      <CustomOrderSection />
      <CallbackCtaSection />
    </div>
  );
}
export default HomePage;
