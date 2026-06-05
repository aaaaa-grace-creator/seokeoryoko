"use client";

import Image from "next/image";

type GuestInquiryConfirmModalProps = {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function GuestInquiryConfirmModal({
  open,
  onCancel,
  onConfirm,
}: GuestInquiryConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="presentation"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guest-inquiry-dialog-title"
        className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-brand-decor"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center bg-gradient-to-b from-brand-bg to-white px-6 pt-6">
          <Image
            src="/guest-inquiry-notice.png"
            alt=""
            width={200}
            height={200}
            unoptimized
            className="h-40 w-auto object-contain sm:h-44"
          />
        </div>
        <div className="px-6 pb-6 pt-2 text-center">
          <h3
            id="guest-inquiry-dialog-title"
            className="text-base font-semibold text-gray-900"
          >
            문의 내용이 공개됩니다
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            로그인하지 않은 상태에서 문의를 등록하면 문의 내용이 다른 이용자에게
            공개됩니다. 계속 진행하시겠습니까?
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-full border border-brand-decor px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-brand-bg"
            >
              취소
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="rounded-full bg-brand-light px-5 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-brand-light/90"
            >
              계속 등록
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
