import { prisma } from "@/lib/prisma";
import CommentsAdminClient from "./comments-client";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; page?: string }>;
};

export default async function AdminCommentsPage({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;
  const { status = "FLAGGED", page = "1" } = await searchParams;

  const currentPage = parseInt(page);
  const ITEMS_PER_PAGE = 20;

  // Fetch comments with filters
  const whereClause: any = {};
  if (status !== "ALL") {
    whereClause.status = status as "OK" | "FLAGGED" | "REMOVED";
  }

  const [comments, totalComments, okCount, flaggedCount, removedCount] = await Promise.all([
    prisma.comment.findMany({
      where: whereClause,
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        deal: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip: (currentPage - 1) * ITEMS_PER_PAGE,
      take: ITEMS_PER_PAGE,
    }),
    prisma.comment.count({ where: whereClause }),
    prisma.comment.count({ where: { status: "OK" } }),
    prisma.comment.count({ where: { status: "FLAGGED" } }),
    prisma.comment.count({ where: { status: "REMOVED" } }),
  ]);

  const totalPages = Math.ceil(totalComments / ITEMS_PER_PAGE);

  // Transform stats
  const statusCounts = {
    OK: 0,
    FLAGGED: 0,
    REMOVED: 0,
    ALL: 0,
  };

  statusCounts.OK = okCount;
  statusCounts.FLAGGED = flaggedCount;
  statusCounts.REMOVED = removedCount;
  statusCounts.ALL = totalComments;

  return (
    <CommentsAdminClient
      locale={locale}
      comments={comments}
      statusCounts={statusCounts}
      currentStatus={status}
      currentPage={currentPage}
      totalPages={totalPages}
      totalComments={totalComments}
    />
  );
}
