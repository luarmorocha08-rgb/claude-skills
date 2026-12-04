"use client";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Mascot } from "@/components/brand/Mascot";
import { Button } from "./Button";
import { Modal } from "./Modal";

type ToastKind = "success" | "error" | "info" | "warning";
type Toast = { id: number; kind: ToastKind; title: string; description?: string; mascot?: boolean };
type ConfirmOpts = { title: string; description?: string; confirmLabel?: string; danger?: boolean };

const Ctx = createContext<{
  toast: (t: Omit<Toast, "id">) => void;
  confirm: (o: ConfirmOpts) => Promise<boolean>;
} | null>(null);

const ICON = { success: CheckCircle2, error: XCircle, info: Info, warning: AlertTriangle };
const COLOR = { success: "#00e676", error: "#eb6263", info: "#338ced", warning: "#d28e05" };

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [confirmState, setConfirm] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const idRef = useRef(0);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = ++idRef.current;
    setToasts((s) => [...s.slice(-3), { ...t, id }]);
    setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), t.kind === "error" ? 6000 : 4200);
  }, []);

  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setConfirm({ ...o, resolve })), []);
  const close = (v: boolean) => {
    confirmState?.resolve(v);
    setConfirm(null);
  };

  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2 max-md:bottom-20" aria-live="polite">
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const I = ICON[t.kind];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 40, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ type: "spring", damping: 24, stiffness: 300 }}
                className="glass-strong pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl p-3.5 pr-9"
              >
                <span className="absolute inset-y-0 left-0 w-0.5" style={{ background: COLOR[t.kind] }} />
                {t.mascot && t.kind === "success" ? (
                  <div className="-my-2 -ml-1">
                    <Mascot mood="success" size={44} float={false} />
                  </div>
                ) : (
                  <I className="mt-0.5 h-5 w-5 shrink-0" style={{ color: COLOR[t.kind] }} />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fg">{t.title}</p>
                  {t.description && <p className="mt-0.5 text-xs text-fg-muted">{t.description}</p>}
                </div>
                <button
                  className="absolute right-2.5 top-2.5 rounded p-1 text-fg-subtle hover:text-fg"
                  onClick={() => setToasts((s) => s.filter((x) => x.id !== t.id))}
                  aria-label="Fechar notificação"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <Modal
        open={!!confirmState}
        onClose={() => close(false)}
        size="sm"
        title={confirmState?.title}
        description={confirmState?.description}
        footer={
          <>
            <Button variant="ghost" onClick={() => close(false)}>
              Cancelar
            </Button>
            <Button variant={confirmState?.danger ? "danger" : "primary"} onClick={() => close(true)} autoFocus>
              {confirmState?.confirmLabel ?? "Confirmar"}
            </Button>
          </>
        }
      >
        <div className="flex items-center gap-3 text-sm text-fg-muted">
          <AlertTriangle className="h-5 w-5 shrink-0 text-warning" />
          Esta ação não poderá ser desfeita.
        </div>
      </Modal>
    </Ctx.Provider>
  );
}

export function useFeedback() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useFeedback fora do FeedbackProvider");
  return c;
}
