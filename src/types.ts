import type { CSSProperties, ReactNode } from "react";

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "center"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type ToastVariant =
  | "default"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "loading";

export type ToastAnimation = "slide" | "fade" | "scale" | "bounce";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  position?: ToastPosition;
  animation?: ToastAnimation;
  autoClose?: boolean;
  duration?: number;
  pauseOnHover?: boolean;
  showCloseButton?: boolean;
  showProgress?: boolean;
  icon?: ReactNode | null;
  action?: ToastAction;
  className?: string;
  style?: CSSProperties;
  render?: (toast: ToastItem, dismiss: () => void) => ReactNode;
  onClose?: () => void;
}

export interface ToastItem extends Omit<ToastOptions, "id"> {
  id: string;
  variant: ToastVariant;
  position: ToastPosition;
  animation: ToastAnimation;
  autoClose: boolean;
  duration: number;
  pauseOnHover: boolean;
  showCloseButton: boolean;
  showProgress: boolean;
  createdAt: number;
  closing?: boolean;
}

export interface ToastProviderProps {
  children: ReactNode;
  defaultPosition?: ToastPosition;
  defaultAnimation?: ToastAnimation;
  defaultDuration?: number;
  defaultAutoClose?: boolean;
  defaultShowCloseButton?: boolean;
  defaultShowProgress?: boolean;
  maxVisible?: number;
  gap?: number;
}

export interface ToastContextValue {
  toasts: ToastItem[];
  queue: ToastItem[];
  show: (options: ToastOptions) => string;
  success: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  error: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  warning: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  info: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  loading: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  update: (id: string, options: Partial<ToastOptions>) => void;
  dismiss: (id?: string) => void;
  clear: () => void;
}
