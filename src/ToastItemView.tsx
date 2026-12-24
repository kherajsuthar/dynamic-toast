"use client";

import React, { useEffect, useRef, useState } from "react";
import type { ToastItem, ToastVariant } from "../src/types";

function DefaultVariantIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (variant === "error") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="m15 9-6 6M9 9l6 6" />
      </svg>
    );
  }
  if (variant === "warning") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4M12 17h.01" />
      </svg>
    );
  }
  if (variant === "info") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
    );
  }
  if (variant === "loading") {
    return <span className="zt-spinner" aria-hidden="true" />;
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

export interface ToastItemViewProps {
  item: ToastItem;
  onDismiss: (id: string) => void;
}

export function ToastItemView({ item, onDismiss }: ToastItemViewProps) {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef<number>(item.duration);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    remainingRef.current = item.duration;
  }, [item.duration, item.variant]);

  useEffect(() => {
    if (!item.autoClose || item.closing || paused) return;

    startTimeRef.current = Date.now();
    const timer = setTimeout(() => {
      onDismiss(item.id);
    }, Math.max(0, remainingRef.current));

    return () => {
      clearTimeout(timer);
      remainingRef.current = Math.max(
        0,
        remainingRef.current - (Date.now() - startTimeRef.current)
      );
    };
  }, [item.autoClose, item.closing, item.id, paused, onDismiss]);

  if (item.render) {
    return (
      <div
        className={`zt-custom-wrap zt-anim-${item.animation} ${
          item.closing ? "zt-closing" : ""
        }`}
        onMouseEnter={() => item.pauseOnHover && setPaused(true)}
        onMouseLeave={() => item.pauseOnHover && setPaused(false)}
      >
        {item.render(item, () => onDismiss(item.id))}
      </div>
    );
  }

  const actionList = item.actions ?? (item.action ? [item.action] : []);
  const progressPos = item.progressPosition ?? "bottom";
  const hasManualProgress = typeof item.progress === "number";
  const showBar =
    item.showProgress && (hasManualProgress || item.autoClose);

  const isSingleLine = !item.description && actionList.length === 0;
  const isPresetShadow =
    item.shadow === "none" ||
    item.shadow === "sm" ||
    item.shadow === "md" ||
    item.shadow === "lg" ||
    item.shadow === "xl";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`zt-toast zt-variant-${item.variant} zt-anim-${item.animation} ${
        isPresetShadow ? `zt-shadow-${item.shadow}` : ""
      } ${isSingleLine ? "zt-toast-centered" : ""} ${
        item.closing ? "zt-closing" : ""
      } ${item.className ?? ""}`}
      style={{
        ...(!isPresetShadow && item.shadow ? { boxShadow: item.shadow } : {}),
        ...item.style,
      }}
      onMouseEnter={() => item.pauseOnHover && setPaused(true)}
      onMouseLeave={() => item.pauseOnHover && setPaused(false)}
    >
      {item.icon !== null && (
        <div className="zt-icon">
          {item.icon ?? <DefaultVariantIcon variant={item.variant} />}
        </div>
      )}

      <div className="zt-content">
        {item.title && <div className="zt-title">{item.title}</div>}
        {item.description && (
          <div className="zt-description">{item.description}</div>
        )}
        {actionList.length > 0 && (
          <div className="zt-actions-row">
            {actionList.map((act, idx) => (
              <button
                key={`${act.label}-${idx}`}
                type="button"
                className={`zt-action-btn ${
                  act.variant ? `zt-action-btn-${act.variant}` : ""
                }`}
                onClick={() => {
                  act.onClick();
                  if (act.closeOnClick !== false) {
                    onDismiss(item.id);
                  }
                }}
              >
                {act.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {item.showCloseButton && (
        <button
          type="button"
          className="zt-close-btn"
          onClick={() => onDismiss(item.id)}
          aria-label="Close notification"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}

      {showBar && (
        <div
          className={`zt-progress zt-progress-${progressPos} ${
            hasManualProgress ? "zt-progress-manual" : ""
          }`}
          style={{
            height: item.progressHeight ? `${item.progressHeight}px` : undefined,
            backgroundColor: item.progressColor,
            ...(hasManualProgress
              ? {
                  transform: `scaleX(${Math.max(0, Math.min(100, item.progress!)) / 100})`,
                  animation: "none",
                }
              : {
                  animationDuration: `${item.duration}ms`,
                  animationPlayState: paused ? "paused" : "running",
                }),
          }}
        />
      )}
    </div>
  );
}
