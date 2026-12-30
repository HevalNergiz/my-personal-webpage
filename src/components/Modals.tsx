"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import type { EssayItem } from "@/data/essays";
import { useApp } from "./AppShell";
import { DeskWindow } from "./DeskWindow";
import { LightsOut } from "./LightsOut";

export function useNativeDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const programmaticCloseRef = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      programmaticCloseRef.current = false;
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;

    const finish = () => {
      window.clearTimeout(timer);
      delete dialog.dataset.closing;
      if (!dialog.open) return;
      programmaticCloseRef.current = true;
      dialog.close();
    };
    // Play the way out first, then close: not every browser animates a closing dialog.
    // When another dialog takes over, get out of its way at once.
    const replaced = document.querySelectorAll("dialog[open]").length > 1;
    let timer = 0;
    if (replaced) {
      finish();
      return;
    }
    dialog.dataset.closing = "";
    timer = window.setTimeout(finish, 280);
    return () => {
      window.clearTimeout(timer);
      delete dialog.dataset.closing;
    };
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleClose = () => {
      // "close" fires late; if the dialog was reopened meanwhile, it is about the last time
      if (dialog.open) return;
      dialog.returnValue = "";
      if (programmaticCloseRef.current) {
        programmaticCloseRef.current = false;
        return;
      }
      onClose();
    };

    // Escape, or a press outside
    const onCancel = (e: Event) => {
      if (e.target !== dialog) return;
      e.preventDefault();
      onClose();
    };

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        pressedOutside = isOutside(e);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!("closedBy" in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        onClose();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [onClose]);

  return ref;
}

export function Modals() {
  const { activeModal, closeModal, activeEssay, showToast } = useApp();

  return (
    <>
      <EssayDialog
        open={activeModal === "essay" && activeEssay !== null}
        onClose={closeModal}
        essay={activeEssay}
        showToast={showToast}
      />
      <LightsOut open={activeModal === "f1"} onClose={closeModal} />
      <DeskWindow open={activeModal === "desk"} onClose={closeModal} />
    </>
  );
}

/* 1. Serene Typographic Essay Reader */
function EssayDialog({
  open,
  onClose,
  essay,
  showToast,
}: {
  open: boolean;
  onClose: () => void;
  essay: EssayItem | null;
  showToast: (text: string) => void;
}) {
  const ref = useNativeDialog(open, onClose);
  const articleRef = useRef<HTMLElement | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (open && articleRef.current) {
      articleRef.current.scrollTop = 0;
    }
    setCopiedCode(false);
  }, [open, essay?.id]);

  const handleCopyCode = async () => {
    if (!essay?.codeBlock) return;
    try {
      await navigator.clipboard.writeText(essay.codeBlock.code);
      setCopiedCode(true);
      showToast("Copied code snippet");
      window.setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      showToast("Could not copy snippet");
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={essay ? "essay-dialog-title" : undefined}
      aria-label={essay ? undefined : "Essay reader"}
      {...({ closedby: "any" } as Record<string, string>)}
      className="native-modal"
      style={{ maxWidth: "min(680px, calc(100vw - 24px))" }}
    >
      {essay && (
        <>
          <header className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4 sm:px-8">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-note text-[11.5px] text-[#b8b0a3]">
              <span className="text-[#e6cfa0]">{essay.category}</span>
              <span aria-hidden="true" className="opacity-45">·</span>
              <time dateTime={essay.dateIso} className="tabular">{essay.date}</time>
              <span aria-hidden="true" className="opacity-45">·</span>
              <span>{essay.readTime}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close essay"
              className="pressable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[#f1ede5] hover:bg-white/[0.15]"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <article ref={articleRef} className="overflow-y-auto px-6 py-7 sm:px-9 sm:py-8">
            <div className="mx-auto max-w-[62ch]">
              <h1
                id="essay-dialog-title"
                className="font-editorial text-[28px] leading-[1.18] tracking-[-0.02em] text-[#f4f0e8] sm:text-[34px]"
              >
                {essay.title}
              </h1>

              {essay.subtitle && (
                <p className="mt-3 text-[15px] leading-[1.6] text-[#ada69a]">{essay.subtitle}</p>
              )}

              <div className="my-6 h-px bg-white/10" aria-hidden="true" />

              <div className="space-y-4">
                {essay.paragraphs.map((paragraph, index) => (
                  <p key={index} className="text-[15.5px] leading-[1.82] text-[#dfd9ce]">
                    {paragraph}
                  </p>
                ))}
              </div>

              {essay.codeBlock && (
                <div className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#0b0a09]">
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2">
                    <span className="font-mono-note text-[11px] tracking-[0.04em] text-[#a59d90]">
                      {essay.codeBlock.lang}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      aria-label="Copy code"
                      className="pressable inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono-note text-[11px] text-[#b8b0a3] hover:bg-white/[0.08] hover:text-[#f1ede5]"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="h-3 w-3 text-[#e6cfa0]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto px-4 py-4 font-mono-note text-[12.5px] leading-[1.68] text-[#e8d5b0]">
                    <code>{essay.codeBlock.code}</code>
                  </pre>
                </div>
              )}

              {essay.footnote && (
                <footer className="mt-7 border-t border-white/10 pt-4 text-[13px] leading-[1.65] text-[#a59d90]">
                  {essay.footnote}
                </footer>
              )}
            </div>
          </article>
        </>
      )}
    </dialog>
  );
}
