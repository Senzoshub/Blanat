import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { ReportsInbox } from '@/components/admin/reports-inbox';
import { ReportStatus } from '@prisma/client';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string; status?: string }>;
};

export default async function ReportsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  
  const page = parseInt(sp.page || '1');
  const status = sp.status || 'unresolved';
  const limit = 10;
  const skip = (page - 1) * limit;

  // Check if user is admin/moderator
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/auth/sign-in?next=/${locale}/admin/reports`);
  }

  // Get user role
  const userProfile = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true }
  });

  if (!userProfile || !['MODERATOR', 'ADMIN'].includes(userProfile.role)) {
    redirect(`/${locale}/`);
  }

  // Build where clause based on status
  const whereClause = status === 'resolved' 
    ? { status: ReportStatus.RESOLVED }
    : { status: ReportStatus.OPEN };

  // Get reports
  const [reports, totalReports] = await Promise.all([
    prisma.report.findMany({
      where: whereClause,
      include: {
        user: {
          include: { profile: true }
        },
        deal: {
          select: { id: true, title: true, status: true }
        },
        comment: {
          select: { id: true, body: true, status: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.report.count({ where: whereClause })
  ]);

  const totalPages = Math.ceil(totalReports / limit);

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="max-w-6xl mx-auto">
        <ReportsInbox 
          reports={reports}
          currentPage={page}
          totalPages={totalPages}
          totalReports={totalReports}
          currentStatus={status}
          locale={locale}
        />
      </div>
    </div>
  );
}
