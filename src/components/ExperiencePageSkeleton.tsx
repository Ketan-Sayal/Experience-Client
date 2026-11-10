const ExperiencePageSkeleton = () => {
  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center gap-2">
        <div className="w-28 h-8 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero image placeholder */}
        <div className="w-full h-[320px] sm:h-[420px] rounded-3xl bg-gray-200 dark:bg-gray-850 animate-pulse mb-8" />

        {/* 2 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="p-8 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex flex-col gap-4 animate-pulse">
              <div className="w-32 h-6 rounded-full bg-amber-500/20" />
              <div className="w-3/4 h-10 rounded-xl bg-gray-200 dark:bg-gray-800" />
              <div className="w-48 h-5 rounded-lg bg-gray-200 dark:bg-gray-800" />
              <div className="w-full h-24 rounded-xl bg-gray-200 dark:bg-gray-800 mt-2" />
            </div>

            <div className="h-64 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 animate-pulse" />
          </div>

          <div className="lg:col-span-4 p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 flex flex-col gap-5 animate-pulse">
            <div className="w-32 h-8 rounded-xl bg-gray-200 dark:bg-gray-800" />
            <div className="w-full h-12 rounded-xl bg-gray-200 dark:bg-gray-800" />
            <div className="w-full h-20 rounded-2xl bg-gray-200 dark:bg-gray-800" />
            <div className="w-full h-12 rounded-xl bg-amber-500/30" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperiencePageSkeleton;
