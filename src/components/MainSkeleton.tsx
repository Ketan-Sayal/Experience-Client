const MainSkeleton = () => {
  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 flex flex-col w-full">
      {/* Header Skeleton */}
      <div className="w-full h-18 py-3.5 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
            <div className="w-28 h-6 rounded-lg bg-gray-200 dark:bg-gray-800 animate-pulse" />
          </div>
          <div className="hidden md:flex gap-3">
            <div className="w-64 h-10 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
            <div className="w-10 h-10 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
            <div className="w-24 h-10 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Hero Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="w-48 h-7 rounded-full bg-amber-500/10 animate-pulse" />
          <div className="w-full max-w-md h-12 rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
          <div className="w-3/4 h-6 rounded-lg bg-gray-200 dark:bg-gray-800 animate-pulse" />
          <div className="w-full max-w-lg h-14 rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse mt-3" />
        </div>
        <div className="lg:col-span-5 h-[360px] rounded-3xl bg-gray-200 dark:bg-gray-850 animate-pulse" />
      </div>

      {/* Grid Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="w-56 h-8 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse mb-8" />
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array(8)
            .fill(0)
            .map((_, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white dark:bg-gray-850 border border-gray-200 dark:border-gray-800 p-4 flex flex-col gap-4 animate-pulse shadow-sm"
              >
                <div className="w-full aspect-[16/10] rounded-xl bg-gray-200 dark:bg-gray-800" />
                <div className="flex justify-between items-center">
                  <div className="w-2/3 h-5 rounded-lg bg-gray-200 dark:bg-gray-800" />
                  <div className="w-12 h-5 rounded-md bg-gray-200 dark:bg-gray-800" />
                </div>
                <div className="w-full h-8 rounded-lg bg-gray-200 dark:bg-gray-800" />
                <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-800">
                  <div className="w-16 h-5 rounded-md bg-gray-200 dark:bg-gray-800" />
                  <div className="w-20 h-5 rounded-md bg-gray-200 dark:bg-gray-800" />
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default MainSkeleton;
