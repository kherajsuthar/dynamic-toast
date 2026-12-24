"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { ToastItemView } from "./ToastItemView";
import {
  clearToasts,
  configureToastDefaults,
  dismissToast,
  getToastServerSnapshot,
  getToastSnapshot,
  showToast,
  subscribeToastStore,
  toast,
  updateToast,
} from "./toastStore";
import type {
  ToastContextValue,
  ToastPosition,
  ToastProviderProps,
} from "./types";

const POSITIONS: ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "center",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const ToastContext = createContext<ToastContextValue | null>(null);

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function ToastProvider({
  children,
  defaultPosition = "bottom-right",
  defaultAnimation = "slide",
  defaultShadow = "lg",
  defaultDuration = 4000,
  defaultAutoClose = true,
  defaultShowCloseButton = true,
  defaultShowProgress = true,
  maxVisible = 4,
  gap = 10,
}: ToastProviderProps) {
  useEffect(() => {
    configureToastDefaults({
      position: defaultPosition,
      animation: defaultAnimation,
      shadow: defaultShadow,
      duration: defaultDuration,
      autoClose: defaultAutoClose,
      showCloseButton: defaultShowCloseButton,
      showProgress: defaultShowProgress,
      maxVisible,
    });
  }, [
    defaultPosition,
    defaultAnimation,
    defaultShadow,
    defaultDuration,
    defaultAutoClose,
    defaultShowCloseButton,
    defaultShowProgress,
    maxVisible,
  ]);

  const snap = useSyncExternalStore(
    subscribeToastStore,
    getToastSnapshot,
    getToastServerSnapshot
  );

  const contextValue = useMemo<ToastContextValue>(
    () => ({
      toasts: snap.toasts,
      queue: snap.queue,
      show: showToast,
      success: toast.success,
      error: toast.error,
      warning: toast.warning,
      info: toast.info,
      loading: toast.loading,
      update: updateToast,
      dismiss: dismissToast,
      clear: clearToasts,
    }),
    [snap.toasts, snap.queue]
  );

  const isClient = useSyncExternalStore(
    emptySubscribe,
    getClientMounted,
    getServerMounted
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {isClient &&
        createPortal(
          <div className="zt-portal-root" aria-live="polite">
            {POSITIONS.map((pos) => {
              const items = snap.toasts.filter((t) => t.position === pos);
              if (items.length === 0) return null;
              return (
                <div
                  key={pos}
                  className={`zt-viewport zt-pos-${pos}`}
                  style={{ gap }}
                >
                  {items.map((item) => (
                    <ToastItemView
                      key={item.id}
                      item={item}
                      onDismiss={dismissToast}
                    />
                  ))}
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a <ToastProvider />");
  }
  return ctx;
}
