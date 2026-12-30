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

/* Essay reader: styles in globals.css under .essay-reader */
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
      // so the arrow keys scroll, and no ring is drawn around the close button
      articleRef.current.focus();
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
      className="native-modal essay-reader"
    >
      {essay && (
        <>
          <header className="flex items-center justify-between gap-4 px-5 pt-4 pb-3 sm:px-12 sm:pt-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-note text-[12px] text-[#a3a4a8]">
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
              className="pressable -mr-2 inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-[#a3a4a8] hover:text-white"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </header>

          <article
            ref={articleRef}
            tabIndex={-1}
            style={{ outline: "none" }}
            lang={essay.lang.toLowerCase()}
            className="overflow-y-auto px-5 pt-5 pb-12 sm:px-12 sm:pt-6 sm:pb-16"
          >
            <div>
              <h1
                id="essay-dialog-title"
                className="font-editorial text-[32px] leading-[1.12] tracking-[-0.02em] text-balance text-[#f3f1ec] sm:text-[42px]"
              >
                {essay.title}
              </h1>

              {essay.subtitle && (
                <p className="mt-4 text-[16px] leading-[1.55] text-pretty text-[#a3a4a8]">{essay.subtitle}</p>
              )}

              <div className="mt-9 space-y-5">
                {essay.paragraphs.map((paragraph, index) => (
                  <p key={index} className="font-editorial text-[18px] leading-[1.68] text-pretty text-[#d9d8d4]">
                    {paragraph}
                  </p>
                ))}
              </div>

              {essay.codeBlock && (
                <div className="mt-8 overflow-hidden rounded-[4px] border border-white/10 bg-black/40">
                  <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2">
                    <span className="font-mono-note text-[11px] tracking-[0.04em] text-[#a3a4a8]">
                      {essay.codeBlock.lang}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      aria-label="Copy code"
                      className="pressable inline-flex items-center gap-1.5 rounded-[3px] px-2 py-0.5 font-mono-note text-[11px] text-[#a3a4a8] hover:bg-white/[0.08] hover:text-[#f1ede5]"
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
                <footer className="mt-10 text-[14px] leading-[1.65] text-[#a3a4a8]">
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
