"use client";
import { useFormStatus } from "react-dom";
export function Submit({
  children,
  pendingLabel = "Please wait…",
}: {
  children: React.ReactNode;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} aria-busy={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}
