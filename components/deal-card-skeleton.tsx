export function DealCardSkeleton() {
  return (
    <article className="card animate-pulse">
      <div className="flex gap-4">
        <div className="w-36 h-28 bg-white/10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-24 bg-white/10 rounded" />
          <div className="h-5 w-3/4 bg-white/10 rounded" />
          <div className="h-4 w-2/3 bg-white/10 rounded" />
        </div>
      </div>
    </article>
  );
}

export default DealCardSkeleton;