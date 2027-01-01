# @kherajsuthar/dynamic-toast

Modern, queue-based, fully customizable toast notification system for **React.js**, **Next.js**, and **Electron.js**.

![@kherajsuthar/dynamic-toast Preview](https://cdn.jsdelivr.net/npm/@kherajsuthar/dynamic-toast/assets/preview.jpg)

## Installation

```bash
npm i @kherajsuthar/dynamic-toast
```

## Setup

1. Import `@kherajsuthar/dynamic-toast/styles.css` and wrap your app in `<ToastProvider>`:
```tsx
import { ToastProvider } from "@kherajsuthar/dynamic-toast";
import "@kherajsuthar/dynamic-toast/styles.css";

export default function RootLayout({ children }) {
  return (
    <ToastProvider defaultPosition="bottom-right" maxVisible={4}>
      {children}
    </ToastProvider>
  );
}
```

2. Trigger toasts anywhere via `toast` or `useToast()`:
```tsx
import { toast } from "@kherajsuthar/dynamic-toast";

toast.success("Ad published!", {
  description: "Your campaign is now live.",
  position: "top-right",
  animation: "bounce",
  duration: 4000,
});
```

## Features
- **7 Positions**: `top-left`, `top-center`, `top-right`, `center`, `bottom-left`, `bottom-center`, `bottom-right`.
- **Queue-Based**: Automatically queues overflow toasts beyond `maxVisible` and promotes them smoothly as active toasts close.
- **4 Animations**: `slide`, `fade`, `scale`, `bounce`.
- **Fully Customizable**: Optional `title` & `description`, `autoClose`, `duration`, `pauseOnHover`, `showCloseButton`, `showProgress`, `action`, `toast.promise(...)`, or completely custom `render(toast, dismiss)`.
