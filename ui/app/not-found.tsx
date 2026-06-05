import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-bg px-4 text-center">
      <h1 className="text-2xl font-bold text-gray-800">여행지를 찾을 수 없습니다</h1>
      <Link
        href="/"
        className="mt-6 rounded-full bg-brand-light px-6 py-3 text-sm font-semibold text-gray-800 hover:bg-brand-light/90"
      >
        메인으로 돌아가기
      </Link>
    </div>
  );
}
