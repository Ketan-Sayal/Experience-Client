import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useForm, type SubmitHandler } from "react-hook-form";
import { SigninMutation } from "../../utils/react-queries/queries/query-mutations";
import Cookies from "js-cookie";
import { login } from "../../features/authSlice";
import { useAppDispatch } from "../../hooks/useAppDispatch";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import { Mail, Lock, Eye, EyeOff, LogIn, Shield } from "lucide-react";

interface Inputs {
  email: string;
  password: string;
}

const Signin = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { mutateAsync: signin, isPending } = SigninMutation();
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

  const onSubmit: SubmitHandler<Inputs> = async (data: { email: string; password: string }) => {
    try {
      const email = data?.email;
      const password = data?.password;
      const res = await signin({ email, password });
      const user = res?.user;
      dispatch(login(user));
      const token = res?.token;
      Cookies.set("auth-booklit-token", token, { expires: 7 });
      navigate("/");
      toast.success("Welcome back! Logged in successfully");
    } catch (error) {
      const err = error as AxiosError;
      const { message } = (err.response?.data as any) || { message: "Invalid email or password" };
      toast.error(message);
    }
  };

  return (
    <div className="w-full max-w-md bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl p-7 sm:p-9 flex flex-col gap-6">
      
      {/* Form Header */}
      <div className="flex flex-col gap-1 text-center">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center mb-1">
          <LogIn className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-950 dark:text-white tracking-tight">
          Welcome Back
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          Enter your details to access your booked experiences
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              type="email"
              placeholder="you@example.com"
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
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Password
            </label>
          </div>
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

        {/* Submit Button */}
        <Button
          text="Sign In"
          loading={isPending}
          loadingText="Authenticating..."
          type="submit"
          className="w-full py-3.5 font-bold shadow-lg shadow-amber-500/20 mt-2"
          startIcon={<LogIn className="w-4 h-4" />}
        />
      </form>

      {/* Footer Navigation */}
      <div className="flex flex-col gap-3 text-center border-t border-gray-100 dark:border-gray-800 pt-4 text-xs text-gray-500 dark:text-gray-400">
        <p>
          Don't have an account?{" "}
          <Link
            className="font-bold text-amber-600 dark:text-amber-400 hover:underline"
            to="/signup"
          >
            Sign Up
          </Link>
        </p>
        <p className="pt-1">
          Are you an administrator?{" "}
          <Link
            className="font-semibold text-gray-700 dark:text-gray-300 hover:text-amber-500 flex items-center justify-center gap-1 inline-flex"
            to="/admin/login"
          >
            <Shield className="w-3.5 h-3.5 text-amber-500" />
            Admin Portal
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signin;
