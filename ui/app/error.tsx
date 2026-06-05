"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-bg px-4 text-center">
      <h1 className="text-lg font-semibold text-gray-900">페이지를 불러오지 못했습니다</h1>
      <p className="mt-2 max-w-md text-sm text-gray-600">
        개발 서버가 꼬였을 수 있습니다. 터미널에서 서버를 종료한 뒤{" "}
        <code className="rounded bg-white px-1">npm run dev:clean</code>으로 다시
        실행해 보세요.
      </p>
      {error.message && (
        <p className="mt-3 max-w-lg break-all text-xs text-red-600">{error.message}</p>
      )}
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-full bg-brand-light px-5 py-2 text-sm font-semibold text-gray-800"
      >
        다시 시도
      </button>
    </div>
  );
}
