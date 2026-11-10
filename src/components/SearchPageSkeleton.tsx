const SearchPageSkeleton = () => {
  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-b border-gray-200/80 dark:border-gray-800">
        <div className="w-48 h-8 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse mb-2" />
        <div className="w-64 h-5 rounded-lg bg-gray-200 dark:bg-gray-800 animate-pulse" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="w-full grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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

export default SearchPageSkeleton;
