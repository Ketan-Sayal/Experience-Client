import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { config } from "./config";
import { useAppDispatch } from "./hooks/useAppDispatch";
import { login, logout } from "./features/authSlice";
import { Outlet } from "react-router-dom";
import MainSkeleton from "./components/MainSkeleton";
import { adminLogin, adminLogout } from "./features/adminSlice";
import { Toaster } from "./components/ui/sonner";
import { useAppSelector } from "./hooks/useRootState";
import { startKeepAlive } from "./services/keepAliveService";

function App() {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(() => {
    const token = Cookies.get("auth-booklit-token");
    const adminToken = Cookies.get("admin-auth-booklit-token");
    return Boolean(
      (token && token !== "undefined") || (adminToken && adminToken !== "undefined")
    );
  });
  const theme = useAppSelector((state) => state.theme.theme);

  useEffect(() => {
    let isMounted = true;
    const token = Cookies.get("auth-booklit-token");
    const adminToken = Cookies.get("admin-auth-booklit-token");

    if (token && token !== "undefined") {
      axios
        .get(`${config.backendUrl}/api/v1/users/user/data`, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 15000,
        })
        .then((res) => {
          if (!isMounted) return;
          const user = res.data?.data?.user;
          if (user) {
            dispatch(login(user));
          } else {
            dispatch(logout());
          }
        })
        .catch((err) => {
          if (!isMounted) return;
          if (err?.response?.status === 401) {
            Cookies.remove("auth-booklit-token");
          }
          dispatch(logout());
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    } else if (adminToken && adminToken !== "undefined") {
      axios
        .get(`${config.backendUrl}/api/v1/admins/get`, {
          headers: { Authorization: `Bearer ${adminToken}` },
          timeout: 15000,
        })
        .then((res) => {
          if (!isMounted) return;
          const admin = res.data?.data?.admin;
          if (admin) {
            dispatch(adminLogin(admin));
          } else {
            dispatch(adminLogout());
          }
        })
        .catch((err) => {
          if (!isMounted) return;
          if (err?.response?.status === 401) {
            Cookies.remove("admin-auth-booklit-token");
          }
          dispatch(adminLogout());
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    }

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const stopKeepAlive = startKeepAlive();
    return () => {
      stopKeepAlive();
    };
  }, []);

  return !loading ? (
    <>
      <Outlet />
      <Toaster />
    </>
  ) : (
    <MainSkeleton />
  );
}

export default App;
