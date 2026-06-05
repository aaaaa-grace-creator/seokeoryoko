"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { notifyAuthChange } from "@/lib/auth-client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const text = await res.text();
      let data: { error?: string; message?: string } = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        setError(
          res.ok
            ? "응답 처리 중 오류가 발생했습니다."
            : `서버 오류가 발생했습니다. (${res.status})`
        );
        return;
      }

      if (!res.ok) {
        setError(data.error ?? "로그인에 실패했습니다.");
        return;
      }

      notifyAuthChange();
      router.refresh();
      router.push("/");
    } catch {
      setError("네트워크 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      <main className="mx-auto flex max-w-md flex-col px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="mb-2 text-center text-2xl font-bold text-gray-900">
          로그인
        </h1>
        <p className="mb-8 text-center text-sm text-gray-600">
          세끼니 계정으로 로그인하세요.
        </p>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-brand-decor bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              이메일
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-lg border border-brand-decor px-3 py-2.5 text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="비밀번호"
              className="w-full rounded-lg border border-brand-decor px-3 py-2.5 text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-red-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-brand-light py-3 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-brand-light/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "로그인 중..." : "로그인"}
          </button>

          <p className="text-center text-sm text-gray-600">
            계정이 없으신가요?{" "}
            <Link href="/register" className="font-medium text-brand-light hover:underline">
              회원가입
            </Link>
          </p>
        </form>
      </main>

      <Footer />
    </div>
  );
}
