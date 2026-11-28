"use client";

import { useCallback, useState } from "react";

/** Small helper around the shared <Toast>: `const { toast, show, close } = useToast()`. */
export function useToast() {
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success" as "success" | "error",
  });

  const show = useCallback(
    (message: string, type: "success" | "error" = "success") =>
      setToast({ visible: true, message, type }),
    []
  );
  const close = useCallback(() => setToast((t) => ({ ...t, visible: false })), []);

  return { toast, show, close };
}
