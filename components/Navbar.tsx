import Image from "next/image";
import Link from "next/link";

const navLinks = [
  { label: "홈", href: "/", active: true },
  { label: "여행지", href: "#destinations" },
  { label: "회화", href: "#" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-brand-decor/60 bg-brand-bg/95 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/logo.jpg"
            alt="로고"
            width={48}
            height={48}
            className="h-10 w-10 rounded-full object-cover sm:h-12 sm:w-12"
            priority
          />
        </Link>

        <ul className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-brand-point ${
                  link.active
                    ? "border-b-2 border-brand-point pb-0.5 text-brand-point"
                    : "text-gray-600"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-brand-light/40 sm:inline-block"
          >
            로그인
          </button>
          <button
            type="button"
            className="rounded-full bg-brand-point px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-point/90 sm:px-4"
          >
            회원가입
          </button>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-decor bg-white text-lg shadow-sm transition hover:bg-brand-light/30 sm:h-10 sm:w-10"
            aria-label="프로필"
          >
            👤
          </button>
        </div>
      </nav>

      <ul className="flex justify-center gap-6 border-t border-brand-decor/40 px-4 py-2 md:hidden">
        {navLinks.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className={`text-xs font-medium ${
                link.active ? "text-brand-point" : "text-gray-600"
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </header>
  );
}
