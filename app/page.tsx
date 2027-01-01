import SalesCampaignBanner from "@/components/layout/sales-campaign-banner";
import WheelLauncher from "@/components/layout/wheel-launcher";
import ProductGrid from "@/components/product/product-grid";
import { getWheelConfiguration } from "@/lib/server/wheel";
import { getAllProducts } from "@/sanity/lib/query";

export const revalidate = 300;

// Off by default: it gives away real products.
const wheelEnabled = process.env.NEXT_PUBLIC_ENABLE_WHEEL === "true";

const Home = async () => {
  const [products, wheel] = await Promise.all([
    getAllProducts(),
    wheelEnabled ? getWheelConfiguration() : null,
  ]);

  return (
    <div>
      <SalesCampaignBanner />
      {wheel && wheel.products.length > 0 && (
        <WheelLauncher products={wheel.products} winningIndex={wheel.winningIndex} />
      )}
      <section className="container mx-auto py-8">
        <ProductGrid products={products} />
      </section>
    </div>
  );
};

export default Home;
