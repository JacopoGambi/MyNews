'use client';

const bone = 'bg-skeleton rounded-sm';

export function SkeletonMarketRow() {
  return (
    <div className="grid grid-cols-[1fr_72px_auto] items-center gap-3 px-3 py-2.5 animate-pulse">
      <div>
        <div className={`h-3 w-24 ${bone} mb-1.5`} />
        <div className={`h-2 w-10 ${bone}`} />
      </div>
      <div className={`h-6 w-[72px] ${bone}`} />
      <div className="flex flex-col items-end">
        <div className={`h-3 w-16 ${bone} mb-1.5`} />
        <div className={`h-2 w-12 ${bone}`} />
      </div>
    </div>
  );
}

export function SkeletonMarketCard() {
  return (
    <div className="snap-start shrink-0 w-[150px] rounded-md border border-border bg-surface p-3 animate-pulse">
      <div className={`h-3 w-20 ${bone} mb-3`} />
      <div className={`h-6 w-full ${bone} mb-3`} />
      <div className={`h-3 w-16 ${bone}`} />
    </div>
  );
}

export function SkeletonNewsRow() {
  return (
    <div className="flex gap-4 py-4 animate-pulse">
      <div className="w-0.5 bg-skeleton rounded-full" />
      <div className="flex-1">
        <div className={`h-2.5 w-40 ${bone} mb-3`} />
        <div className={`h-4 w-3/4 ${bone} mb-2`} />
        <div className={`h-3 w-full ${bone} mb-1.5`} />
        <div className={`h-3 w-2/3 ${bone}`} />
      </div>
      <div className={`w-24 h-[72px] ${bone} shrink-0`} />
    </div>
  );
}

export function SkeletonNewsHero() {
  return (
    <div className="animate-pulse">
      <div className={`aspect-video w-full ${bone} mb-4`} />
      <div className={`h-7 w-5/6 ${bone} mb-3`} />
      <div className={`h-3.5 w-full ${bone} mb-1.5`} />
      <div className={`h-3.5 w-full ${bone} mb-1.5`} />
      <div className={`h-3.5 w-1/2 ${bone} mb-4`} />
      <div className={`h-2.5 w-48 ${bone}`} />
    </div>
  );
}

export function SkeletonTicker() {
  return (
    <div className="h-9 border-b border-border bg-surface flex items-center px-4">
      <div className={`h-3 w-full max-w-3xl ${bone} animate-pulse`} />
    </div>
  );
}

// ALIAS TEMPORANEO per TopNews/NewsByCategory — rimuovere in Task 11
export const SkeletonNewsCard = SkeletonNewsRow;
