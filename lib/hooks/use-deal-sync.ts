// No-op stub: local/dev indexing disabled
export function useDealSync(..._args: any[]) {
  return null;
}

// No-op stub for Prisma extension
export function createDealSyncExtension() {
  return {
    query: {
      deal: {
        async create({ args, query }: any) {
          return query(args);
        },
        async update({ args, query }: any) {
          return query(args);
        },
        async delete({ args, query }: any) {
          return query(args);
        },
      },
    },
  };
}
