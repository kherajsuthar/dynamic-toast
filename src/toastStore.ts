import type { ReactNode } from "react";
import type {
  ToastAnimation,
  ToastItem,
  ToastOptions,
  ToastPosition,
  ToastShadow,
} from "./types";

export interface ToastStoreDefaults {
  position: ToastPosition;
  animation: ToastAnimation;
  shadow: ToastShadow | string;
  duration: number;
  autoClose: boolean;
  showCloseButton: boolean;
  showProgress: boolean;
  maxVisible: number;
}

export interface ToastStoreSnapshot {
  toasts: ToastItem[];
  queue: ToastItem[];
}

let defaults: ToastStoreDefaults = {
  position: "bottom-right",
  animation: "slide",
  shadow: "lg",
  duration: 4000,
  autoClose: true,
  showCloseButton: true,
  showProgress: true,
  maxVisible: 4,
};

let snapshot: ToastStoreSnapshot = {
  toasts: [],
  queue: [],
};

const listeners = new Set<() => void>();
let idCounter = 0;

function emit() {
  listeners.forEach((fn) => fn());
}

export function configureToastDefaults(next: Partial<ToastStoreDefaults>) {
  defaults = { ...defaults, ...next };
}

export function subscribeToastStore(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getToastSnapshot(): ToastStoreSnapshot {
  return snapshot;
}

const SERVER_SNAPSHOT: ToastStoreSnapshot = { toasts: [], queue: [] };
export function getToastServerSnapshot(): ToastStoreSnapshot {
  return SERVER_SNAPSHOT;
}

function promoteFromQueue(
  currentToasts: ToastItem[],
  currentQueue: ToastItem[]
): ToastStoreSnapshot {
  if (currentQueue.length === 0) {
    return { toasts: currentToasts, queue: currentQueue };
  }

  const nextToasts = [...currentToasts];
  const remainingQueue: ToastItem[] = [];

  for (const item of currentQueue) {
    const countAtPos = nextToasts.filter(
      (t) => t.position === item.position && !t.closing
    ).length;
    if (countAtPos < defaults.maxVisible) {
      nextToasts.push(item);
    } else {
      remainingQueue.push(item);
    }
  }

  return { toasts: nextToasts, queue: remainingQueue };
}

export function showToast(options: ToastOptions): string {
  const id = options.id ?? `ztoast-${++idCounter}-${Date.now()}`;
  const position = options.position ?? defaults.position;
  const variant = options.variant ?? "default";

  const item: ToastItem = {
    ...options,
    id,
    variant,
    position,
    animation: options.animation ?? defaults.animation,
    shadow: options.shadow ?? defaults.shadow,
    autoClose:
      options.autoClose !== undefined
        ? options.autoClose
        : variant === "loading"
          ? false
          : defaults.autoClose,
    duration: options.duration ?? defaults.duration,
    pauseOnHover: options.pauseOnHover ?? true,
    showCloseButton: options.showCloseButton ?? defaults.showCloseButton,
    showProgress: options.showProgress ?? defaults.showProgress,
    createdAt: Date.now(),
  };

  const visibleAtPosition = snapshot.toasts.filter(
    (t) => t.position === position && !t.closing
  ).length;

  if (visibleAtPosition < defaults.maxVisible) {
    snapshot = {
      toasts: [...snapshot.toasts, item],
      queue: snapshot.queue,
    };
  } else {
    snapshot = {
      toasts: snapshot.toasts,
      queue: [...snapshot.queue, item],
    };
  }

  emit();
  return id;
}

export function updateToast(id: string, options: Partial<ToastOptions>): void {
  const updateItem = (t: ToastItem): ToastItem =>
    t.id === id
      ? {
          ...t,
          ...options,
          id: t.id,
          variant: options.variant ?? t.variant,
          position: options.position ?? t.position,
          animation: options.animation ?? t.animation,
          shadow: options.shadow ?? t.shadow,
          autoClose: options.autoClose ?? t.autoClose,
          duration: options.duration ?? t.duration,
          showCloseButton: options.showCloseButton ?? t.showCloseButton,
          showProgress: options.showProgress ?? t.showProgress,
        }
      : t;

  snapshot = {
    toasts: snapshot.toasts.map(updateItem),
    queue: snapshot.queue.map(updateItem),
  };
  emit();
}

export function dismissToast(id?: string): void {
  if (!id) {
    clearToasts();
    return;
  }

  // If still in queue, remove immediately
  if (snapshot.queue.some((t) => t.id === id)) {
    snapshot = {
      toasts: snapshot.toasts,
      queue: snapshot.queue.filter((t) => t.id !== id),
    };
    emit();
    return;
  }

  const target = snapshot.toasts.find((t) => t.id === id);
  if (!target || target.closing) return;

  // Mark closing for exit animation, then remove & promote next queued item
  snapshot = {
    toasts: snapshot.toasts.map((t) =>
      t.id === id ? { ...t, closing: true } : t
    ),
    queue: snapshot.queue,
  };
  emit();

  setTimeout(() => {
    target.onClose?.();
    const filtered = snapshot.toasts.filter((t) => t.id !== id);
    snapshot = promoteFromQueue(filtered, snapshot.queue);
    emit();
  }, 200);
}

export function clearToasts(): void {
  snapshot = { toasts: [], queue: [] };
  emit();
}

export const toast = {
  show: showToast,
  success: (
    title: ReactNode,
    options?: Omit<ToastOptions, "title" | "variant">
  ) => showToast({ ...options, title, variant: "success" }),
  error: (
    title: ReactNode,
    options?: Omit<ToastOptions, "title" | "variant">
  ) => showToast({ ...options, title, variant: "error" }),
  warning: (
    title: ReactNode,
    options?: Omit<ToastOptions, "title" | "variant">
  ) => showToast({ ...options, title, variant: "warning" }),
  info: (
    title: ReactNode,
    options?: Omit<ToastOptions, "title" | "variant">
  ) => showToast({ ...options, title, variant: "info" }),
  loading: (
    title: ReactNode,
    options?: Omit<ToastOptions, "title" | "variant">
  ) => showToast({ ...options, title, variant: "loading", autoClose: false }),
  update: updateToast,
  dismiss: dismissToast,
  clear: clearToasts,
  async promise<T>(
    promise: Promise<T>,
    messages: {
      loading: ReactNode;
      success: ReactNode | ((data: T) => ReactNode);
      error: ReactNode | ((err: unknown) => ReactNode);
    },
    options?: Omit<ToastOptions, "title" | "variant">
  ): Promise<T> {
    const id = showToast({
      ...options,
      title: messages.loading,
      variant: "loading",
      autoClose: false,
    });
    try {
      const result = await promise;
      updateToast(id, {
        title:
          typeof messages.success === "function"
            ? messages.success(result)
            : messages.success,
        variant: "success",
        autoClose: options?.autoClose ?? true,
      });
      return result;
    } catch (err) {
      updateToast(id, {
        title:
          typeof messages.error === "function"
            ? messages.error(err)
            : messages.error,
        variant: "error",
        autoClose: options?.autoClose ?? true,
      });
      throw err;
    }
  },
};
