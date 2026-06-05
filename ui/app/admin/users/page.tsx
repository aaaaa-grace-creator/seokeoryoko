"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { UserRole } from "@/lib/roles";
import { ROLE_LABELS } from "@/lib/roles";
import { isSuperAdminEmail } from "@/lib/super-admin";

type AdminUserRow = {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  createdAt: string;
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [myId, setMyId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me", {
        credentials: "include",
        cache: "no-store",
      });
      const meData = (await meRes.json()) as {
        user: { id: number; role: UserRole } | null;
      };
      if (!meData.user || meData.user.role !== "SUPER_ADMIN") {
        alert("최고 관리자만 접근할 수 있습니다.");
        router.replace("/");
        return;
      }
      setMyId(meData.user.id);

      const res = await fetch("/api/admin/users", {
        credentials: "include",
        cache: "no-store",
      });
      if (res.status === 403) {
        alert("접근 권한이 없습니다.");
        router.replace("/");
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { users: AdminUserRow[] };
      setUsers(data.users);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function changeRole(targetId: number, role: UserRole) {
    const target = users.find((u) => u.id === targetId);
    if (!target) return;

    const label = ROLE_LABELS[role];
    if (
      !confirm(
        `${target.name}(${target.email}) 님의 역할을 「${label}」(으)로 변경할까요?`
      )
    ) {
      return;
    }

    setUpdatingId(targetId);
    try {
      const res = await fetch(`/api/admin/users/${targetId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        alert(data.error ?? "역할 변경에 실패했습니다.");
        return;
      }
      await loadUsers();
    } catch {
      alert("역할 변경 중 오류가 발생했습니다.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteUser(targetId: number) {
    const target = users.find((u) => u.id === targetId);
    if (!target) return;

    if (
      !confirm(
        `${target.name}(${target.email}) 회원을 삭제할까요?\n게시글·댓글·좋아요 등 관련 데이터도 함께 삭제됩니다.`
      )
    ) {
      return;
    }

    setDeletingId(targetId);
    try {
      const res = await fetch(`/api/admin/users/${targetId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        alert(data.error ?? "회원 삭제에 실패했습니다.");
        return;
      }
      setUsers((prev) => prev.filter((u) => u.id !== targetId));
    } catch {
      alert("회원 삭제 중 오류가 발생했습니다.");
    } finally {
      setDeletingId(null);
    }
  }

  function canDeleteUser(u: AdminUserRow) {
    return u.id !== myId && !isSuperAdminEmail(u.email);
  }

  return (
    <div className="min-h-screen bg-brand-bg">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900">회원 관리</h1>
        <p className="mt-2 text-sm text-gray-600">
          가입된 사용자를 확인하고 관리자 권한을 부여·해제하거나 회원을 삭제할 수
          있습니다.
        </p>

        {loading ? (
          <p className="mt-8 text-center text-sm text-gray-500">불러오는 중...</p>
        ) : users.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-brand-decor bg-white p-8 text-center text-sm text-gray-500 shadow-sm">
            등록된 회원이 없습니다.
          </p>
        ) : (
          <div className="mt-8 overflow-hidden rounded-2xl border border-brand-decor bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-brand-decor bg-brand-bg/80">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-gray-700">닉네임</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">이메일</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">가입일</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">역할</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">권한 변경</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">삭제</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-decor/60">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-brand-bg/40">
                      <td className="px-4 py-3 font-medium text-[#5a9fc8]">
                        {u.name}
                        {u.id === myId && (
                          <span className="ml-1 text-xs text-gray-400">(나)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{u.email}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-gray-800">{u.roleLabel}</td>
                      <td className="px-4 py-3">
                        {isSuperAdminEmail(u.email) ? (
                          <span className="text-sm text-gray-500">변경 불가</span>
                        ) : (
                          <select
                            value={u.role === "SUPER_ADMIN" ? "USER" : u.role}
                            disabled={updatingId === u.id}
                            onChange={(e) =>
                              changeRole(u.id, e.target.value as UserRole)
                            }
                            className="rounded-lg border border-brand-decor bg-white px-2 py-1.5 text-sm text-gray-800 outline-none focus:border-brand-light focus:ring-2 focus:ring-brand-light/40 disabled:opacity-60"
                          >
                            <option value="USER">일반 사용자</option>
                            <option value="ADMIN">일반 관리자</option>
                          </select>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {canDeleteUser(u) ? (
                          <button
                            type="button"
                            onClick={() => deleteUser(u.id)}
                            disabled={deletingId === u.id || updatingId === u.id}
                            className="text-sm text-red-500 transition hover:text-red-600 disabled:opacity-50"
                          >
                            {deletingId === u.id ? "삭제 중..." : "삭제"}
                          </button>
                        ) : (
                          <span className="text-sm text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
