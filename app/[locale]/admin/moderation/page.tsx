import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { DealModerationQueue } from '@/components/admin/deal-moderation-queue';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
};

export default async function ModerationPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  
  const page = parseInt(sp.page || '1');
  const limit = 10;
  const skip = (page - 1) * limit;

  // Check if user is admin/moderator
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/sign-in?next=/${locale}/admin/moderation`);
  }

  // Get user role
  const userProfile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true }
  });

  if (!userProfile || !['MODERATOR', 'ADMIN'].includes(userProfile.role)) {
    redirect(`/${locale}/`);
  }

  // Get pending deals
  const [deals, totalDeals] = await Promise.all([
    prisma.deal.findMany({
      where: { status: 'PENDING' },
      include: {
        user: {
          include: { profile: true }
        },
        category: true,
        merchant: { select: { name: true, slug: true } },
        _count: { select: { votes: true, comments: true } }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.deal.count({ where: { status: 'PENDING' } })
  ]);

  const totalPages = Math.ceil(totalDeals / limit);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-6xl mx-auto">
        <DealModerationQueue 
          deals={deals}
          currentPage={page}
          totalPages={totalPages}
          totalDeals={totalDeals}
          locale={locale}
        />
      </div>
    </div>
  );
}
