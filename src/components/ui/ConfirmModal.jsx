import { useEffect } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import Button from "./Button";

export default function ConfirmModal({
  isOpen,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  danger = false,
  loading = false
}) {
  const { darkMode } = useTheme();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !loading) {
        onCancel?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  const panelClass = darkMode
    ? "border border-zinc-700 bg-zinc-900 text-white"
    : "border border-slate-200 bg-white text-slate-900";

  const descriptionClass = darkMode
    ? "text-zinc-400"
    : "text-slate-500";

  const cancelClass = darkMode
    ? "border border-zinc-600 bg-zinc-800 text-zinc-100 hover:bg-zinc-700"
    : "border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onCancel?.();
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-description"
        className={`relative w-full max-w-md rounded-2xl p-6 shadow-2xl sm:p-7 ${panelClass}`}
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          aria-label="Close confirmation dialog"
          className={`absolute right-4 top-4 rounded-lg p-2 transition-colors ${
            darkMode
              ? "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          }`}
        >
          <X size={19} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-5 flex h-16 w-16 items-center justify-center rounded-full ${
              danger
                ? darkMode
                  ? "bg-red-950 text-red-400"
                  : "bg-red-100 text-red-600"
                : darkMode
                  ? "bg-amber-950 text-amber-400"
                  : "bg-amber-100 text-amber-600"
            }`}
          >
            {danger ? <Trash2 size={28} /> : <AlertTriangle size={28} />}
          </div>

          <h2
            id="confirm-modal-title"
            className="text-xl font-bold tracking-tight"
          >
            {title}
          </h2>

          <p
            id="confirm-modal-description"
            className={`mt-3 max-w-sm text-sm leading-6 ${descriptionClass}`}
          >
            {message}
          </p>

          <div className="mt-7 flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${cancelClass}`}
            >
              {cancelText}
            </button>

            <Button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                danger
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {confirmText}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}