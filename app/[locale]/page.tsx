import HomeTabs from "@/components/home/home-tabs";

type PageProps = { params: Promise<{ locale: string }> };

export default async function LocaleHomePage({ params }: PageProps) {
  const { locale } = await params; // ✅ Next 15: params est une Promise

  // sécurise le chargement des deals avec cache
  let items: any[] = [];
  let hot: any[] = [];
  try {
    const [dealsResult, hotResult] = await Promise.all([
      import("@/lib/deals/queries").then(m => m.getDealsData({ limit: 12 })),
      import("@/lib/deals/queries").then(m => m.getHotDealsData({ limit: 6 })),
    ]);
    items = Array.isArray((dealsResult as any)?.deals)
      ? (dealsResult as any).deals
      : Array.isArray(dealsResult)
      ? (dealsResult as any)
      : [];
    hot = Array.isArray(hotResult) ? hotResult : [];
  } catch {
    items = [];
    hot = [];
  }
  
  const dir = locale === "ar" ? "rtl" : "ltr";
  
  return (
    <main className="container mx-auto px-4 py-6" dir={dir} id="main-content">
      {/* Hero éventuel ici */}
      <HomeTabs locale={locale} items={items} hot={hot} />
    </main>
  );
}

// Aide Next à connaître les locales buildées (facultatif mais évite des 404)
export function generateStaticParams() {
  return [{ locale: "fr" }, { locale: "ar" }];
}
