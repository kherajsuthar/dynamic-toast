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

export type ToastShadow = "none" | "sm" | "md" | "lg" | "xl";

export interface ToastAction {
  label: string;
  onClick: () => void;
  variant?: "default" | "primary" | "danger";
  closeOnClick?: boolean;
}

export interface ToastOptions {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  position?: ToastPosition;
  animation?: ToastAnimation;
  /** Shadow preset ('none' | 'sm' | 'md' | 'lg' | 'xl') or custom CSS box-shadow */
  shadow?: ToastShadow | string;
  autoClose?: boolean;
  duration?: number;
  pauseOnHover?: boolean;
  showCloseButton?: boolean;
  showProgress?: boolean;
  /** Manual progress percentage (0..100) for controlled/upload toasts */
  progress?: number;
  /** Position of the progress bar @default 'bottom' */
  progressPosition?: "bottom" | "top";
  /** Custom progress bar color */
  progressColor?: string;
  /** Progress bar height in px @default 3 */
  progressHeight?: number;
  icon?: ReactNode | null;
  action?: ToastAction;
  /** Multiple dynamic action buttons */
  actions?: ToastAction[];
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
  shadow: ToastShadow | string;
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
  defaultShadow?: ToastShadow | string;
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
