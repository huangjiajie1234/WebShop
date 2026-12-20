import type { UserRole } from "@prisma/client";

export function canManageCatalog(role: string | undefined): boolean {
  return role === "OWNER" || role === "ADMIN";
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