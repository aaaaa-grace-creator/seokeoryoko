export type UserRole = "USER" | "ADMIN" | "SUPER_ADMIN";

export const ROLE_LABELS: Record<UserRole, string> = {
  USER: "일반 사용자",
  ADMIN: "일반 관리자",
  SUPER_ADMIN: "최고 관리자",
};

export function isAdminRole(role: UserRole): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function isSuperAdminRole(role: UserRole): boolean {
  return role === "SUPER_ADMIN";
}

export function canDeleteAnyBoardPost(role: UserRole): boolean {
  return isAdminRole(role);
}

export function canEditAnyBoardPost(role: UserRole): boolean {
  return isAdminRole(role);
}

export function canEditBoardPost(
  role: UserRole | null,
  authorId: number,
  currentUserId: number | null
): boolean {
  if (!currentUserId || !role) return false;
  if (canEditAnyBoardPost(role)) return true;
  return authorId === currentUserId;
}
