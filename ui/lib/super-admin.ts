/** 최고 관리자는 이 이메일 계정만 사용 */
export const SUPER_ADMIN_EMAIL = "keh8226@gmail.com";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isSuperAdminEmail(email: string): boolean {
  return normalizeEmail(email) === normalizeEmail(SUPER_ADMIN_EMAIL);
}
