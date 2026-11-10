import { useState } from "react";
import { useForm } from "react-hook-form";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { AdminSigninMutation } from "../../utils/react-queries/queries/query-mutations";
import Cookies from "js-cookie";
import { useAppDispatch } from "../../hooks/useAppDispatch";
import { adminLogin } from "../../features/adminSlice";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import { ShieldAlert, Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";

interface Inputs {
  email: string;
  password: string;
}

const AdminLoginPage = () => {
  const { mutateAsync: signin, isPending } = AdminSigninMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: Inputs) => {
    try {
      const res = await signin(data);
      const token = res.token;
      Cookies.set("admin-auth-booklit-token", token, { expires: 7 });
      const admin = res?.Admin;
      dispatch(adminLogin(admin));
      navigate("/admin/dashboard");
      toast.success("Administrator authenticated");
    } catch (error) {
      const err = error as AxiosError;
      const { message } = (err.response?.data as any) || { message: "Invalid administrator credentials" };
      toast.error(message);
    }
  };

  return (
    <div className="w-full max-w-md bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl p-7 sm:p-9 flex flex-col gap-6">
      
      {/* Header */}
      <div className="flex flex-col gap-1 text-center">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center mb-1">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-950 dark:text-white tracking-tight">
          Admin Gateway
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          Enter authorized administrative credentials
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Admin Email
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              type="email"
              placeholder="admin@booklit.com"
              className="pl-10"
              {...register("email", {
                required: { value: true, message: "Email is required" },
              })}
            />
          </div>
          {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Secret Key / Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="pl-10 pr-10"
              {...register("password", {
                required: { value: true, message: "Password is required" },
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <span className="text-xs text-red-500">{errors.password.message}</span>
          )}
        </div>

        {/* Submit */}
        <Button
          text="Authorize Access"
          loading={isPending}
          loadingText="Verifying security credentials..."
          type="submit"
          className="w-full py-3.5 font-bold shadow-lg shadow-amber-500/20 mt-2"
          startIcon={<ShieldAlert className="w-4 h-4" />}
        />
      </form>

      {/* Return to Home */}
      <div className="text-center border-t border-gray-100 dark:border-gray-800 pt-4">
        <Link
          className="text-xs font-semibold text-gray-500 hover:text-amber-500 inline-flex items-center gap-1.5 transition-colors"
          to="/"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Explorer Home</span>
        </Link>
      </div>
    </div>
  );
};

export default AdminLoginPage;
