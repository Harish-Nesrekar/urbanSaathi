"use client";

import { useEffect, useRef } from "react";

type ImagePreviewModalProps = {
  previewImage: string | null;
  onClose: () => void;
};

export default function ImagePreviewModal({
  previewImage,
  onClose,
}: ImagePreviewModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  // Escape to close, lock page scroll, and move focus into the dialog
  useEffect(() => {
    if (!previewImage) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewImage, onClose]);

  if (!previewImage) return null;

  const buttonBase =
    "inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Attachment preview"
      className="fixed inset-0 z-[100] flex flex-col bg-[#0B141A]/90"
      onClick={onClose}
    >
      {/* Toolbar */}
      <div
        className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-sm text-[#B4C2BE]">Attachment</p>

        <div className="flex items-center gap-2">
          <a
            href={previewImage}
            target="_blank"
            rel="noreferrer"
            className={`${buttonBase} bg-white/10 hover:bg-white/20`}
          >
            Open in new tab
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className={`${buttonBase} bg-teal-600 hover:bg-teal-500`}
          >
            Close
          </button>
        </div>
      </div>

      {/* Image stage: clicking the empty area closes, clicking the image does not */}
      <div className="flex min-h-0 flex-1 items-center justify-center p-4 pt-0 sm:p-6 sm:pt-0">
        <img
          src={previewImage}
          alt="Full size attachment"
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full rounded-lg object-contain"
        />
      </div>
    </div>
  );
}