import { prisma } from "@/lib/prisma";
import DealsAdminClient from "./deals-client";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; page?: string }>;
};

export default async function AdminDealsPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { status = "PENDING", page = "1" } = await searchParams;

  const currentPage = parseInt(page);
  const ITEMS_PER_PAGE = 20;

  // Fetch deals with filters
  const whereClause: any = {};
  if (status !== "ALL") {
    whereClause.status = status as "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
  }

  const [
    deals,
    totalDeals,
    pendingCount,
    approvedCount,
    rejectedCount,
    expiredCount,
  ] = await Promise.all([
    prisma.deal.findMany({
      where: whereClause,
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        category: true,
        merchant: true,
        _count: {
          select: {
            comments: true,
            votes: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip: (currentPage - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
    prisma.deal.count({ where: whereClause }),
    prisma.deal.count({ where: { status: "PENDING" } }),
    prisma.deal.count({ where: { status: "APPROVED" } }),
    prisma.deal.count({ where: { status: "REJECTED" } }),
    prisma.deal.count({ where: { status: "EXPIRED" } }),
  ]);

  const totalPages = Math.ceil(totalDeals / ITEMS_PER_PAGE);

  // Transform stats
  const statusCounts = {
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
    EXPIRED: 0,
    ALL: 0,
  };

  statusCounts.PENDING = pendingCount;
  statusCounts.APPROVED = approvedCount;
  statusCounts.REJECTED = rejectedCount;
  statusCounts.EXPIRED = expiredCount;
  statusCounts.ALL = pendingCount + approvedCount + rejectedCount + expiredCount;

  return (
    <DealsAdminClient
      locale={locale}
      deals={deals}
      statusCounts={statusCounts}
      currentStatus={status}
      currentPage={currentPage}
      totalPages={totalPages}
      totalDeals={totalDeals}
    />
  );
}
