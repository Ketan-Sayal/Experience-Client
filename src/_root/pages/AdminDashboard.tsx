import { useState, useMemo } from "react";
import { Navigate } from "react-router-dom";
import Cookies from "js-cookie";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import {
  Plus,
  LayoutDashboard,
  Layers,
  Compass,
  IndianRupee,
  Users,
  CalendarCheck,
  BarChart3,
  Search,
  CheckCircle2,
  XCircle,
  TrendingUp,
} from "lucide-react";
import {
  GetAdminBookings,
  GetAdminStats,
  GetAdminUsers,
  GetAllExperiences,
  UpdateAdminBookingStatus,
} from "../../utils/react-queries/queries/query-mutations";
import Card from "../../components/Card";
import Button from "../../components/Button";
import Input from "../../components/Input";
import Modal from "../../components/Modal";

type AdminTab = "overview" | "catalog" | "bookings" | "users";

const AdminDashboard = () => {
  const token = Cookies.get("admin-auth-booklit-token") || "";
  const [activeTab, setActiveTab] = useState<AdminTab>("catalog");
  const [open, setOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [bookingSearch, setBookingSearch] = useState("");

  const { data, isLoading, isError } = GetAllExperiences();
  const { data: statsData } = GetAdminStats(token);
  const { data: bookingsData, isLoading: isLoadingBookings } = GetAdminBookings(token, {
    status: bookingStatusFilter,
    search: bookingSearch,
  });
  const { data: usersData, isLoading: isLoadingUsers } = GetAdminUsers(token);
  const { mutateAsync: updateBookingStatus, isPending: isUpdatingStatus } =
    UpdateAdminBookingStatus();

  const experiences = useMemo(() => data?.experiences || [], [data]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return experiences;
    return experiences.filter(
      (exp: { title?: string; place?: string; category?: string }) =>
        exp.title?.toLowerCase().includes(q) ||
        exp.place?.toLowerCase().includes(q) ||
        exp.category?.toLowerCase().includes(q)
    );
  }, [experiences, catalogSearch]);

  if (isError) {
    return <Navigate to="/" replace />;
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

  const stats = statsData?.stats || {
    totalExperiences: experiences.length,
    totalUsers: 0,
    totalBookings: 0,
    confirmedBookings: 0,
    pendingBookings: 0,
    cancelledBookings: 0,
    failedBookings: 0,
    totalRevenue: 0,
    totalGuests: 0,
    avgOrderValue: 0,
  };
  const topExperiences = statsData?.topExperiences || [];
  const bookings = bookingsData?.bookings || [];
  const users = usersData?.users || [];

  const handleStatusChange = async (bookingId: string, bookingStatus: "confirmed" | "cancelled") => {
    try {
      await updateBookingStatus({
        token,
        bookingId,
        bookingStatus,
        reason: bookingStatus === "cancelled" ? "Cancelled by administrator" : undefined,
      });
      toast.success(`Booking ${bookingStatus}`);
    } catch (error) {
      const err = error as AxiosError<{ message?: string }>;
      toast.error(err.response?.data?.message || "Failed to update booking");
    }
  };

  return (
    <div className="flex flex-col gap-6 sm:gap-8 w-full max-w-7xl mx-auto">
      {open && <Modal open={open} setOpen={setOpen} />}

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-gray-900/90 border border-gray-200/80 dark:border-gray-800 p-5 sm:p-7 md:p-8 shadow-sm">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 text-[11px] font-bold uppercase tracking-wider w-fit border border-amber-500/20">
                <LayoutDashboard className="w-3.5 h-3.5 text-amber-500" />
                <span>Management Console</span>
              </div>
              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-950 dark:text-white tracking-tight">
                Admin Operations Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 max-w-2xl">
                Manage experiences, monitor revenue analytics, oversee bookings, and view guests.
              </p>
            </div>

            <Button
              onClick={() => setOpen(true)}
              text="Create Experience"
              className="w-full sm:w-auto px-5 py-2.5 font-bold shadow-md shadow-amber-500/20 text-xs sm:text-sm"
              startIcon={<Plus className="w-4 h-4" />}
            />
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-gray-100 dark:border-gray-800/80">
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/70 dark:border-gray-700/70">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                <IndianRupee className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm sm:text-lg font-extrabold text-gray-950 dark:text-white">
                  ₹{Number(stats.totalRevenue || 0).toLocaleString("en-IN")}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">Confirmed Revenue</p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/70 dark:border-gray-700/70">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
                <CalendarCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm sm:text-lg font-extrabold text-gray-950 dark:text-white">
                  {stats.confirmedBookings} / {stats.totalBookings}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">Confirmed Bookings</p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/70 dark:border-gray-700/70">
              <div className="p-2 rounded-xl bg-sky-500/10 text-sky-500">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm sm:text-lg font-extrabold text-gray-950 dark:text-white">
                  {stats.totalUsers}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">Registered Users</p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/70 dark:border-gray-700/70">
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm sm:text-lg font-extrabold text-gray-950 dark:text-white">
                  {experiences.length}
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">Active Experiences</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto thin-scrollbar pt-1">
            {[
              { id: "catalog" as AdminTab, label: "Experiences Catalog", icon: Compass },
              { id: "overview" as AdminTab, label: "Analytics & Revenue", icon: BarChart3 },
              { id: "bookings" as AdminTab, label: "Bookings", icon: CalendarCheck },
              { id: "users" as AdminTab, label: "Users", icon: Users },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                    activeTab === tab.id
                      ? "bg-amber-500 text-slate-950 shadow-sm"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* TAB: CATALOG */}
      {activeTab === "catalog" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl font-bold text-gray-950 dark:text-white tracking-tight flex items-center gap-2">
              <Compass className="w-5 h-5 text-amber-500" />
              Active Catalog ({filteredCatalog.length})
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Filter catalog by title or place..."
                className="pl-9 py-2 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <div
              onClick={() => setOpen(true)}
              className="group relative flex flex-col items-center justify-center min-h-[200px] sm:min-h-[260px] rounded-2xl border-2 border-dashed border-amber-500/40 hover:border-amber-500 dark:border-amber-500/30 dark:hover:border-amber-400 bg-amber-500/[0.02] hover:bg-amber-500/[0.06] transition-all duration-300 cursor-pointer p-6 text-center gap-3 active:scale-[0.99]"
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

            {filteredCatalog.map(
              (
                {
                  title,
                  pic,
                  place,
                  price,
                  description,
                  category,
                  duration,
                  _id,
                }: {
                  title: string;
                  pic: string;
                  place: string;
                  price: number;
                  description: string;
                  category?: string;
                  duration?: string;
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
                  category={category}
                  duration={duration}
                  isUpdateOrDelete={true}
                  description={description}
                />
              )
            )}
          </div>
        </div>
      )}

      {/* TAB: ANALYTICS OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 flex flex-col gap-4 shadow-sm">
            <h3 className="text-base font-bold text-gray-950 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-500" />
              Booking Health Summary
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
                <p className="text-xs text-gray-500">Confirmed</p>
                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {stats.confirmedBookings}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                <p className="text-xs text-gray-500">Pending</p>
                <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                  {stats.pendingBookings}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-gray-500/5 border border-gray-500/20">
                <p className="text-xs text-gray-500">Cancelled</p>
                <p className="text-2xl font-extrabold text-gray-700 dark:text-gray-300">
                  {stats.cancelledBookings}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/20">
                <p className="text-xs text-gray-500">Failed Payments</p>
                <p className="text-2xl font-extrabold text-red-600 dark:text-red-400">
                  {stats.failedBookings}
                </p>
              </div>
            </div>

            <div className="mt-2 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-sm">
              <span className="text-gray-500">Average Order Value</span>
              <span className="font-bold text-gray-950 dark:text-white">
                ₹{Number(stats.avgOrderValue || 0).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Total Confirmed Guests</span>
              <span className="font-bold text-gray-950 dark:text-white">{stats.totalGuests}</span>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 flex flex-col gap-4 shadow-sm">
            <h3 className="text-base font-bold text-gray-950 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-500" />
              Top Performing Experiences
            </h3>

            {topExperiences.length > 0 ? (
              <div className="flex flex-col gap-3">
                {topExperiences.map(
                  (item: {
                    _id: string;
                    title?: string;
                    place?: string;
                    pic?: string;
                    revenue: number;
                    bookingsCount: number;
                    guestsCount: number;
                  }) => (
                    <div
                      key={item._id}
                      className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200/70 dark:border-gray-700/70"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.pic && (
                          <img
                            src={item.pic}
                            alt={item.title || "Experience"}
                            className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-gray-950 dark:text-white truncate">
                            {item.title || "Deleted Experience"}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {item.place} • {item.bookingsCount} booking(s) • {item.guestsCount} guest(s)
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                        ₹{Number(item.revenue || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  )
                )}
              </div>
            ) : (
              <div className="py-12 text-center text-xs sm:text-sm text-gray-500">
                No confirmed revenue data yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: BOOKINGS MANAGEMENT */}
      {activeTab === "bookings" && (
        <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 sm:p-6 shadow-sm flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto thin-scrollbar">
              {["all", "confirmed", "pending", "cancelled", "failed"].map((st) => (
                <button
                  key={st}
                  onClick={() => setBookingStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap ${
                    bookingStatusFilter === st
                      ? "bg-amber-500 text-slate-950"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search ref, guest, experience..."
                className="pl-9 py-2 text-xs sm:text-sm"
              />
            </div>
          </div>

          {isLoadingBookings ? (
            <div className="py-12 text-center text-xs text-gray-500">Loading bookings...</div>
          ) : bookings.length > 0 ? (
            <div className="overflow-x-auto thin-scrollbar">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 text-xs uppercase">
                    <th className="py-3 pr-4">Ref</th>
                    <th className="py-3 pr-4">Guest</th>
                    <th className="py-3 pr-4">Experience</th>
                    <th className="py-3 pr-4">Schedule</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {bookings.map(
                    (b: {
                      _id: string;
                      bookingRef: string;
                      guestName: string;
                      guestEmail: string;
                      dateKey: string;
                      timings: string;
                      quantity: number;
                      totalAmount: number;
                      paymentStatus: string;
                      bookingStatus: string;
                      experience?: { title?: string };
                    }) => (
                      <tr key={b._id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/40">
                        <td className="py-3.5 pr-4 font-mono font-bold text-gray-900 dark:text-gray-100">
                          {b.bookingRef}
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="font-semibold text-gray-900 dark:text-white">
                            {b.guestName}
                          </div>
                          <div className="text-[11px] text-gray-500">{b.guestEmail}</div>
                        </td>
                        <td className="py-3.5 pr-4 max-w-[200px] truncate font-medium">
                          {b.experience?.title || "—"}
                        </td>
                        <td className="py-3.5 pr-4 whitespace-nowrap text-xs">
                          <div>{b.dateKey}</div>
                          <div className="text-gray-500">
                            {b.timings} • {b.quantity} guest(s)
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 font-bold">
                          ₹{b.totalAmount}
                          <span className="block text-[10px] font-normal uppercase text-gray-400">
                            {b.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                              b.bookingStatus === "confirmed"
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : b.bookingStatus === "cancelled"
                                ? "bg-gray-500/10 text-gray-500"
                                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                            }`}
                          >
                            {b.bookingStatus}
                          </span>
                        </td>
                        <td className="py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {b.bookingStatus !== "confirmed" && b.paymentStatus === "paid" && (
                              <button
                                disabled={isUpdatingStatus}
                                onClick={() => handleStatusChange(b._id, "confirmed")}
                                className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                                title="Confirm booking"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            )}
                            {b.bookingStatus !== "cancelled" && (
                              <button
                                disabled={isUpdatingStatus}
                                onClick={() => handleStatusChange(b._id, "cancelled")}
                                className="p-1.5 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20"
                                title="Cancel booking"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs sm:text-sm text-gray-500">
              No bookings match the selected filters.
            </div>
          )}
        </div>
      )}

      {/* TAB: USERS MANAGEMENT */}
      {activeTab === "users" && (
        <div className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 sm:p-6 shadow-sm flex flex-col gap-4">
          <h2 className="text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-500" />
            Registered Users ({users.length})
          </h2>

          {isLoadingUsers ? (
            <div className="py-12 text-center text-xs text-gray-500">Loading users...</div>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto thin-scrollbar">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-500 text-xs uppercase">
                    <th className="py-3 pr-4">User</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Phone</th>
                    <th className="py-3 pr-4">Bookings</th>
                    <th className="py-3 pr-4">Total Spent</th>
                    <th className="py-3">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {users.map(
                    (u: {
                      _id: string;
                      username: string;
                      email: string;
                      phone?: string;
                      bookingsCount: number;
                      confirmedCount: number;
                      totalSpent: number;
                      createdAt?: string;
                    }) => (
                      <tr key={u._id} className="hover:bg-gray-50/70 dark:hover:bg-gray-800/40">
                        <td className="py-3.5 pr-4 font-bold text-gray-950 dark:text-white">
                          {u.username}
                        </td>
                        <td className="py-3.5 pr-4 text-gray-600 dark:text-gray-300">{u.email}</td>
                        <td className="py-3.5 pr-4 text-gray-500">{u.phone || "—"}</td>
                        <td className="py-3.5 pr-4">
                          {u.confirmedCount} confirmed / {u.bookingsCount} total
                        </td>
                        <td className="py-3.5 pr-4 font-bold text-emerald-600 dark:text-emerald-400">
                          ₹{Number(u.totalSpent || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="py-3.5 text-gray-500">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center text-xs sm:text-sm text-gray-500">
              No registered users found.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
