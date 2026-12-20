import type { UserRole } from "@prisma/client";

/** 所有者、管理员均可进入管理后台 */
export function canAccessAdmin(role: string | undefined): boolean {
  return role === "OWNER" || role === "ADMIN";
}

export function canManageCatalog(role: string | undefined): boolean {
  return canAccessAdmin(role);
}

export function canManageUsers(role: string | undefined): boolean {
  return role === "OWNER";
}

export const roleLabels: Record<UserRole, string> = {
  USER: "普通用户",
  ADMIN: "管理员",
  OWNER: "所有者",
};

/** 所有者给他人分配权限时，最高只能设为管理员 */
export const ownerAssignableRoles: UserRole[] = ["USER", "ADMIN"];