import axios from "axios";
import { config } from "../config";

export const KEEP_ALIVE_INTERVAL_MS = 5 * 60 * 1000; // 300,000 ms (5 minutes)
export const KEEP_ALIVE_TIMEOUT_MS = 15_000;
const TIMER_JITTER_TOLERANCE_MS = 5_000;

let isRunning = false;
let activeConsumers = 0;
let intervalId: ReturnType<typeof setInterval> | null = null;
let activeController: AbortController | null = null;
let lastAttemptAt = 0;

function getHealthCheckUrl(): string | null {
  const rawUrl = config.backendUrl?.trim();
  if (!rawUrl || rawUrl === "undefined" || rawUrl === "null") {
    return null;
  }

  return `${rawUrl.replace(/\/+$/, "")}/health`;
}

async function sendHealthCheck(): Promise<void> {
  if (!isRunning || activeController !== null) {
    return;
  }

  const now = Date.now();
  if (
    lastAttemptAt > 0 &&
    now - lastAttemptAt < KEEP_ALIVE_INTERVAL_MS - TIMER_JITTER_TOLERANCE_MS
  ) {
    return;
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return;
  }

  const healthUrl = getHealthCheckUrl();
  if (!healthUrl) {
    return;
  }

  const controller = new AbortController();
  activeController = controller;
  lastAttemptAt = now;

  try {
    await axios.get(healthUrl, {
      signal: controller.signal,
      timeout: KEEP_ALIVE_TIMEOUT_MS,
    });
  } catch (error) {
    if (axios.isCancel(error) || controller.signal.aborted) {
      return;
    }

    const message =
      error instanceof Error ? error.message : "Unknown network error";
    console.warn(`[KeepAlive] Health check failed: ${message}`);
  } finally {
    if (activeController === controller) {
      activeController = null;
    }
  }
}

function handleVisibilityChange(): void {
  if (typeof document === "undefined" || document.visibilityState !== "visible") {
    return;
  }

  void sendHealthCheck();
}

function teardown(): void {
  isRunning = false;

  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }

  if (typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  }

  if (activeController !== null) {
    activeController.abort();
    activeController = null;
  }

  lastAttemptAt = 0;
}

/**
 * Starts the singleton frontend-to-backend keep-alive service.
 * Returns a cleanup callback that stops the service when no active consumers remain.
 */
export function startKeepAlive(): () => void {
  activeConsumers += 1;

  if (!isRunning && typeof window !== "undefined") {
    isRunning = true;

    intervalId = setInterval(() => {
      void sendHealthCheck();
    }, KEEP_ALIVE_INTERVAL_MS);

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }

    void sendHealthCheck();
  }

  let released = false;
  return () => {
    if (released) {
      return;
    }
    released = true;

    activeConsumers = Math.max(0, activeConsumers - 1);
    if (activeConsumers === 0) {
      teardown();
    }
  };
}

/**
 * Forcefully stops the keep-alive service and cleans up timers, listeners, and pending requests.
 */
export function stopKeepAlive(): void {
  activeConsumers = 0;
  teardown();
}
