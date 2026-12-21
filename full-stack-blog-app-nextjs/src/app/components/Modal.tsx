"use client";
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

const Modal = ({ children, openModal, setOpenModal }: any) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!openModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenModal(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [openModal, setOpenModal]);

  if (!openModal || !mounted) return null;

  // Rendered in <body>: a parent with backdrop-filter (the sticky header) would otherwise
  // become the containing block for position:fixed and clip the dialog.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpenModal(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border bg-card shadow-xl sm:max-w-2xl sm:rounded-2xl"
      >
        <button
          type="button"
          onClick={() => setOpenModal(false)}
          aria-label="Close dialog"
          className="btn-icon absolute right-3 top-3 z-10 border-transparent"
        >
          <X size={18} aria-hidden />
        </button>
        <div className="overflow-y-auto p-5 sm:p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
