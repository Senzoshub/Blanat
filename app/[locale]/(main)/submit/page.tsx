import { requireUserOrRedirect } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import SubmitForm from "@/components/submit/submit-form";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function SubmitPage({ params }: Props) {
  const { locale } = await params;
  const user = await requireUserOrRedirect(locale, `/${locale}/submit`);

  // Fetch categories and merchants for the form
  const [categories, merchants] = await Promise.all([
    prisma.category.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { name: 'asc' }
    }),
    prisma.merchant.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { name: 'asc' }
    })
  ]);

  return (
    <div className="min-h-[calc(100vh-64px)] bg-bg">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-token mb-2">
              {locale === "ar" ? "نشر صفقة جديدة" : "Publier un deal"}
            </h1>
            <p className="text-muted">
              {locale === "ar" 
                ? "شارك أفضل العروض والصفقات مع المجتمع"
                : "Partagez les meilleures offres et deals avec la communauté"
              }
            </p>
          </div>

          <SubmitForm 
            locale={locale}
            categories={categories}
            merchants={merchants}
          />
        </div>
      </div>
    </div>
  );
}