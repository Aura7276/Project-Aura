import { useEffect, useRef } from "react";
import { X, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { stamp, type Thread } from "./model";
import "./care.css";
export function Dialog({
  title,
  close,
  busy,
  children,
}: {
  title: string;
  close: () => void;
  busy: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      aria-labelledby="care-dialog"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="care-line">
        <h2 id="care-dialog">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          disabled={busy}
          onClick={close}
        >
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Messages({ record: r }: { record: Thread }) {
  return (
    <>
      <small>
        {r.status} · {r.workspace ?? "Personal"} · {r.id.slice(0, 8)}
      </small>
      {r.due && <p>Next target · {stamp(r.due)}</p>}
      <div className="care-messages">
        {r.messages.map((m, i) => (
          <div key={i} className={m.staff ? "care-staff" : ""}>
            <small>
              {m.staff ? "AURA" : "Customer"} · {stamp(m.at)}
            </small>
            <p>{m.body}</p>
          </div>
        ))}
      </div>
    </>
  );
}
export function Body({ label = "Message" }: { label?: string }) {
  return (
    <label>
      {label}
      <textarea
        required
        minLength={3}
        maxLength={2000}
        name="body"
        placeholder="Leave out passwords, ID numbers and payment details."
      />
    </label>
  );
}
export function Back({ desk = false }: { desk?: boolean }) {
  return (
    <Link className="care-back" href={desk ? "/admin" : "/workspaces"}>
      <ArrowLeft size={16} />
      {desk ? "Control Centre" : "Workspaces"}
    </Link>
  );
}
