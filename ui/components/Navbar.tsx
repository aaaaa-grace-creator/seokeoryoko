"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  BoardIcon,
  HiraganaAIcon,
  HomeIcon,
  PlaneIcon,
  QnaIcon,
  UsersManageIcon,
} from "@/components/NavIcons";
import { AUTH_CHANGE_EVENT, notifyAuthChange } from "@/lib/auth-client";
import { isSuperAdminRole, type UserRole } from "@/lib/roles";

const navLinks = [
  { label: "홈", href: "/", match: (path: string) => path === "/", Icon: HomeIcon },
  {
    label: "여행지",
    href: "/#destinations",
    match: () => false,
    Icon: PlaneIcon,
  },
  {
    label: "회화",
    href: "/conversation",
    match: (path: string) => path === "/conversation",
    Icon: HiraganaAIcon,
  },
  {
    label: "커뮤니티",
    href: "/board",
    match: (path: string) => path.startsWith("/board"),
    Icon: BoardIcon,
    iconClass: "h-6 w-6",
  },
  {
    label: "Q & A",
    href: "/qna",
    match: (path: string) => path.startsWith("/qna"),
    Icon: QnaIcon,
    iconClass: "h-6 w-6",
  },
] as const;

type AuthUser = {
  id: number;
  email: string;
  name: string;
  bio: string | null;
  profileImage: string | null;
  role: UserRole;
};

function navLinkClass(active: boolean, desktop = false) {
  const base =
    "inline-flex items-center justify-center transition-colors hover:text-brand-light";
  const activeClass = active
    ? desktop
      ? "border-b-2 border-brand-light pb-1 text-brand-light"
      : "text-brand-light"
    : "text-gray-600";
  return `${base} ${activeClass}`;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [avatarImageError, setAvatarImageError] = useState(false);
  const [avatarVersion, setAvatarVersion] = useState(0);

  const fetchAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", {
        credentials: "include",
        cache: "no-store",
      });
      const data = (await res.json()) as { user: AuthUser | null };
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    fetchAuth();
    const onAuthChange = () => fetchAuth();
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange);
  }, [fetchAuth]);

  useEffect(() => {
    setAvatarImageError(false);
  }, [user?.profileImage]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
      notifyAuthChange();
      router.refresh();
    } catch {
      alert("로그아웃 중 오류가 발생했습니다.");
    } finally {
      setLoggingOut(false);
    }
  }

  const isLoggedIn = authChecked && user !== null;
  const showAdminUsersLink = isLoggedIn && user && isSuperAdminRole(user.role);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-decor/60 bg-brand-bg/95 backdrop-blur-sm">
      <nav className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-0 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center bg-transparent py-1 sm:py-1 md:py-1.5"
        >
          <Image
            src="/logo.png"
            alt="세끼니"
            width={1024}
            height={316}
            className="h-6 w-auto bg-transparent object-contain sm:h-7 md:h-7"
            priority
          />
        </Link>

        <ul className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 items-center gap-8">
          {navLinks.map((link) => {
            const active = link.match(pathname);
            return (
              <li key={link.label} className="pointer-events-auto">
                <Link
                  href={link.href}
                  aria-label={link.label}
                  className={navLinkClass(active, true)}
                >
                  <link.Icon className={"iconClass" in link ? link.iconClass : "h-7 w-7"} />
                </Link>
              </li>
            );
          })}
          {showAdminUsersLink && (
            <li className="pointer-events-auto">
              <Link
                href="/admin/users"
                aria-label="회원 관리"
                title="회원 관리"
                className={navLinkClass(pathname.startsWith("/admin"), true)}
              >
                <UsersManageIcon className="h-7 w-7" />
              </Link>
            </li>
          )}
        </ul>

        <div className="relative z-10 flex items-center gap-1.5 sm:gap-2">
          {!authChecked ? (
            <span className="hidden text-sm text-gray-400 sm:inline-block">...</span>
          ) : isLoggedIn ? (
            <>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full border border-brand-decor bg-white px-3 py-1 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-brand-light/40 disabled:opacity-60 sm:px-4"
              >
                {loggingOut ? "로그아웃 중..." : "로그아웃"}
              </button>
              <span
                className="max-w-[5rem] truncate text-sm font-semibold text-[#5a9fc8] sm:max-w-[7rem]"
                title={user.name}
              >
                {user.name}
              </span>
              <Link
                href="/profile"
                className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border border-brand-decor bg-white text-xs shadow-sm transition hover:bg-brand-light/30 sm:h-8 sm:w-8"
                aria-label={`${user.name} 프로필`}
                title={user.name}
              >
                {user.profileImage?.trim() && !avatarImageError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`${user.profileImage}${
                      user.profileImage.includes("?") ? "&" : "?"
                    }v=${avatarVersion}`}
                    alt={`${user.name} 프로필`}
                    className="h-full w-full object-cover"
                    onError={() => setAvatarImageError(true)}
                  />
                ) : (
                  "👤"
                )}
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-1 text-sm font-medium text-gray-700 transition hover:bg-brand-light/40 sm:px-4"
              >
                로그인
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-brand-light px-3 py-1 text-sm font-medium text-gray-800 shadow-sm transition hover:bg-brand-light/90 sm:px-4"
              >
                회원가입
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
