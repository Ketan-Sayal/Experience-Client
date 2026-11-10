import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { useForm, type SubmitHandler } from "react-hook-form";
import { SignupMutation } from "../../utils/react-queries/queries/query-mutations";
import { useAppDispatch } from "../../hooks/useAppDispatch";
import Cookies from "js-cookie";
import { login } from "../../features/authSlice";
import { toast } from "sonner";
import type { AxiosError } from "axios";
import { Mail, Lock, User, Eye, EyeOff, UserPlus, Sparkles } from "lucide-react";

interface Inputs {
  email: string;
  password: string;
  username: string;
}

const Signup = () => {
  const { mutateAsync: signup, isPending } = SignupMutation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>({
    defaultValues: {
      email: "",
      password: "",
      username: "",
    },
  });

  const onSubmit: SubmitHandler<Inputs> = async (data: {
    email: string;
    password: string;
    username: string;
  }) => {
    try {
      const email = data?.email;
      const password = data?.password;
      const username = data.username;
      const res = await signup({ email, password, username });
      const user = res?.user;
      dispatch(login(user));
      const token = res?.token;
      Cookies.set("auth-booklit-token", token, { expires: 7 });
      navigate("/");
      toast.success("Account created successfully! Welcome to Booklit.");
    } catch (error) {
      const err = error as AxiosError;
      const { message } = (err.response?.data as any) || { message: "Something went wrong" };
      toast.error(message);
    }
  };

  return (
    <div className="w-full max-w-md bg-white/90 dark:bg-gray-900/90 backdrop-blur-2xl rounded-3xl border border-gray-200 dark:border-gray-800 shadow-2xl p-7 sm:p-9 flex flex-col gap-6">
      
      {/* Form Header */}
      <div className="flex flex-col gap-1 text-center">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center mb-1">
          <UserPlus className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-gray-950 dark:text-white tracking-tight">
          Create an Account
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          Join thousands of travelers exploring curated adventures
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {/* Username */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Username
          </label>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              type="text"
              placeholder="wanderlust26"
              className="pl-10"
              {...register("username", {
                required: { value: true, message: "Username is required" },
              })}
            />
          </div>
          {errors.username && (
            <span className="text-xs text-red-500">{errors.username.message}</span>
          )}
        </div>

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
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="pl-10 pr-10"
              {...register("password", {
                required: { value: true, message: "Password is required" },
                minLength: { value: 6, message: "Password must be at least 6 characters" },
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
          text="Create Account"
          loading={isPending}
          loadingText="Creating account..."
          type="submit"
          className="w-full py-3.5 font-bold shadow-lg shadow-amber-500/20 mt-2"
          startIcon={<Sparkles className="w-4 h-4" />}
        />
      </form>

      {/* Footer */}
      <div className="text-center border-t border-gray-100 dark:border-gray-800 pt-4 text-xs text-gray-500 dark:text-gray-400">
        Already have an account?{" "}
        <Link
          className="font-bold text-amber-600 dark:text-amber-400 hover:underline"
          to="/login"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default Signup;
