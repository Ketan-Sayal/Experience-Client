import { Navigate, Outlet } from "react-router-dom";
import TopBar from "../components/TopBar";
import { useAppSelector } from "../hooks/useRootState";

const AdminLayout = () => {
  const admin = useAppSelector((state) => state.admin).value;
  if (admin._id === null) {
    return <Navigate to="/" />;
  }

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-950/50 flex flex-col">
      <TopBar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
