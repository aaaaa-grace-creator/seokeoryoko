"use client";

type LoginPromptModalProps = {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function LoginPromptModal({
  open,
  onCancel,
  onConfirm,
}: LoginPromptModalProps) {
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
        aria-labelledby="login-prompt-dialog-title"
        className="w-full max-w-sm rounded-2xl bg-white px-6 py-6 text-center shadow-xl ring-1 ring-brand-decor"
        onClick={(e) => e.stopPropagation()}
      >
        <h3
          id="login-prompt-dialog-title"
          className="text-base font-semibold text-gray-900"
        >
          로그인 후 이용가능한 서비스입니다.
        </h3>
        <p className="mt-2 text-sm text-gray-600">로그인하시겠습니까?</p>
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
            로그인
          </button>
        </div>
      </div>
    </div>
  );
}
