import { Navigate } from "react-router-dom";
import { GetAllExperiences } from "../../utils/react-queries/queries/query-mutations";
import Card from "../../components/Card";
import Button from "../../components/Button";
import { useState } from "react";
import Modal from "../../components/Modal";
import { Plus, LayoutDashboard, Layers, Activity, Compass } from "lucide-react";

const AdminDashboard = () => {
  const { data, isLoading, isError } = GetAllExperiences();
  const [open, setOpen] = useState(false);

  if (isError) {
    return <Navigate to="/" />;
  }

  if (isLoading) {
    return (
      <div className="w-full py-20 flex flex-col justify-center items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
        <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-medium">
          Loading management console...
        </span>
      </div>
    );
  }

  const experiences = data?.experiences || [];

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full max-w-7xl mx-auto">
      {open && <Modal open={open} setOpen={setOpen} />}

      {/* Modern Dashboard Header Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-gray-900/90 border border-gray-200/80 dark:border-gray-800 p-5 sm:p-7 md:p-8 shadow-sm">
        
        {/* Subtle ambient gradient mesh */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-0" />
        
        <div className="relative z-10 flex flex-col gap-5">
          
          {/* Title & Subtitle */}
          <div className="flex flex-col gap-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-[11px] font-bold uppercase tracking-wider w-fit border border-amber-500/20">
              <LayoutDashboard className="w-3.5 h-3.5 text-amber-500" />
              <span>Management Console</span>
            </div>
            
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-950 dark:text-white tracking-tight">
              Admin Experiences Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed">
              Create, update schedules, manage pricing, and delete experiences across your booking platform.
            </p>
          </div>

          {/* Quick Metrics & Actions Bar - 100% Mobile Responsive */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-gray-100 dark:border-gray-800/80">
            
            {/* Stats chips */}
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
              <div className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/70 dark:border-gray-700/70">
                <Layers className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs sm:text-sm font-bold text-gray-950 dark:text-white leading-tight">
                    {experiences.length}
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">
                    Experiences
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/70 dark:border-gray-700/70">
                <Activity className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs sm:text-sm font-bold text-gray-950 dark:text-white leading-tight">
                    Active
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">
                    Live Platform
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Action Button */}
            <Button
              onClick={() => setOpen(true)}
              text="Create Experience"
              className="w-full sm:w-auto px-5 py-2.5 font-bold shadow-md shadow-amber-500/20 text-xs sm:text-sm"
              startIcon={<Plus className="w-4 h-4" />}
            />
          </div>
        </div>
      </div>

      {/* Experiences Grid */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-bold text-gray-950 dark:text-white tracking-tight flex items-center gap-2">
            <Compass className="w-5 h-5 text-amber-500" />
            Active Catalog ({experiences.length})
          </h2>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Click any card to preview details
          </span>
        </div>

        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          
          {/* Create New Experience Card Prompt - Beautifully Proportioned */}
          <div
            onClick={() => setOpen(true)}
            className="group relative flex flex-col items-center justify-center min-h-[200px] sm:min-h-[260px] rounded-2xl border-2 border-dashed border-amber-500/40 hover:border-amber-500 dark:border-amber-500/30 dark:hover:border-amber-400 bg-amber-500/[0.02] hover:bg-amber-500/[0.06] dark:bg-amber-500/[0.03] dark:hover:bg-amber-500/[0.08] transition-all duration-300 cursor-pointer p-6 text-center gap-3 active:scale-[0.99]"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center group-hover:scale-110 shadow-md shadow-amber-500/30 transition-transform duration-300">
              <Plus className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-sm sm:text-base font-bold text-gray-950 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                Create New Experience
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 max-w-[220px] mx-auto leading-relaxed">
                Add photos, schedules, pricing, and timing slots for adventurers.
              </p>
            </div>
          </div>

          {/* Existing Experience Cards */}
          {experiences.map(
            (
              {
                title,
                pic,
                place,
                price,
                description,
                _id,
              }: {
                title: string;
                pic: string;
                place: string;
                price: number;
                description: string;
                _id: string;
              },
              i: number
            ) => (
              <Card
                key={_id || i}
                _id={_id}
                title={title}
                pic={pic}
                place={place}
                price={price}
                isUpdateOrDelete={true}
                description={description}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
