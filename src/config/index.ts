interface IConfig {
  backendUrl: string;
  frontendUrl: string;
  razorPayApiKeyId: string;
}

const cleanEnv = (value: unknown): string => {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed === "undefined" || trimmed === "null") return "";
  return trimmed.replace(/\/+$/, "");
};

export const config: IConfig = {
  backendUrl: cleanEnv(import.meta.env.VITE_BACKEND_URL),
  frontendUrl: cleanEnv(import.meta.env.VITE_FRONTEND_URL),
  razorPayApiKeyId: cleanEnv(import.meta.env.VITE_RAZORPAY_KEY_ID),
};
