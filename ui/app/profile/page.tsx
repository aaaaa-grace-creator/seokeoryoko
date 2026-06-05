"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ActivityCarousel from "@/components/ActivityCarousel";

type AuthUser = {
  id: number;
  email: string;
  name: string;
  bio: string | null;
  profileImage: string | null;
};

type ActivityItem = {
  placeId: string;
  createdAt: string;
};

function PencilEditIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [likedPlaces, setLikedPlaces] = useState<ActivityItem[]>([]);
  const [recentPlaces, setRecentPlaces] = useState<ActivityItem[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadMe() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok) {
          if (!cancelled) {
            setRedirecting(true);
            router.replace("/login");
          }
          return;
        }

        const data = (await res.json()) as { user: AuthUser | null };

        if (!data.user) {
          if (!cancelled) {
            setRedirecting(true);
            router.replace("/login");
          }
          return;
        }

        if (cancelled) return;

        setUser(data.user);
        setName(data.user.name ?? "");
        setBio(data.user.bio ?? "");
        setProfileImage(data.user.profileImage ?? "");
      } catch {
        if (!cancelled) {
          setError("사용자 정보를 불러오지 못했습니다.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMe();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    async function loadActivity() {
      try {
        const res = await fetch("/api/user/activity", {
          credentials: "include",
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          likes?: ActivityItem[];
          recentViews?: ActivityItem[];
        };
        setLikedPlaces(data.likes ?? []);
        setRecentPlaces(data.recentViews ?? []);
      } catch {
        if (!cancelled) {
          setLikedPlaces([]);
          setRecentPlaces([]);
        }
      }
    }

    loadActivity();
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          bio,
          profileImage,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        user?: AuthUser;
      };

      if (!res.ok) {
        setError(data.error ?? "프로필 저장에 실패했습니다.");
        return;
      }

      if (data.user) {
        setUser(data.user);
        setName(data.user.name ?? "");
        setBio(data.user.bio ?? "");
        setProfileImage(data.user.profileImage ?? "");
      }

      setIsEditing(false);
      router.refresh();
    } catch {
      setError("네트워크 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setSaving(false);
    }
  }

  if (loading || redirecting) {
    return (
      <div className="min-h-screen bg-brand-bg">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center text-gray-600">
          {redirecting ? "로그인 페이지로 이동 중..." : "프로필 불러오는 중..."}
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-brand-bg">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-20 text-center">
          <p className="mb-4 text-gray-600">
            {error || "로그인이 필요합니다."}
          </p>
          <Link
            href="/login"
            className="inline-block rounded-full bg-brand-light px-5 py-2 text-sm font-semibold text-gray-800"
          >
            로그인하기
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">내 프로필</h1>
        <p className="mb-10 text-sm text-gray-600">내 프로필을 확인하고 수정할 수 있어요.</p>

        <section className="space-y-5 rounded-2xl border border-brand-decor bg-[#ffe5ef] p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-brand-decor bg-brand-bg text-2xl">
              {user.profileImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.profileImage} alt="프로필" className="h-full w-full object-cover" />
              ) : (
                "👤"
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xl font-bold text-gray-900">{user.name}</p>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setIsEditing(true);
                    }}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-brand-decor bg-white transition hover:bg-brand-bg"
                    aria-label="프로필 수정하기"
                    title="프로필 수정하기"
                  >
                    <PencilEditIcon className="h-3.5 w-3.5 text-[#f0a8be]" />
                  </button>
                )}
              </div>
              <p className="text-sm text-gray-600">{user.bio?.trim() || "한 줄 소개가 없습니다."}</p>
            </div>
          </div>

          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4 border-t border-brand-decor/70 pt-4">
              <div className="space-y-2">
                <label htmlFor="profileImage" className="block text-sm font-medium text-gray-700">
                  프로필 이미지 URL
                </label>
                <input
                  id="profileImage"
                  type="url"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-brand-decor px-3 py-2.5 text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  닉네임
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  maxLength={30}
                  className="w-full rounded-lg border border-brand-decor px-3 py-2.5 text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                  한 줄 소개
                </label>
                <textarea
                  id="bio"
                  rows={3}
                  maxLength={160}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="간단한 소개를 입력해 주세요."
                  className="w-full resize-none rounded-lg border border-brand-decor px-3 py-2.5 text-gray-900 outline-none transition focus:border-brand-light focus:ring-2 focus:ring-brand-light/40"
                />
              </div>

              {error && (
                <p className="text-sm font-medium text-red-600" role="alert">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setIsEditing(false);
                    setName(user.name ?? "");
                    setBio(user.bio ?? "");
                    setProfileImage(user.profileImage ?? "");
                  }}
                  className="rounded-full border border-brand-decor px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-brand-bg"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-brand-light px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-brand-light/90 disabled:opacity-60"
                >
                  {saving ? "저장 중..." : "저장하기"}
                </button>
              </div>
            </form>
          ) : null}
        </section>

        <section className="mt-8 rounded-2xl border border-brand-decor bg-[#d8edf8] p-6 shadow-sm sm:p-8">
          <h3 className="text-base font-semibold text-gray-800">좋아요 누른 여행지</h3>
          {likedPlaces.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">아직 내역이 없습니다.</p>
          ) : (
            <ActivityCarousel placeIds={likedPlaces.map((item) => item.placeId)} />
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-brand-decor bg-[#d8edf8] p-6 shadow-sm sm:p-8">
          <h3 className="text-base font-semibold text-gray-800">최근 본 여행지</h3>
          {recentPlaces.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">아직 내역이 없습니다.</p>
          ) : (
            <ActivityCarousel placeIds={recentPlaces.map((item) => item.placeId)} />
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
