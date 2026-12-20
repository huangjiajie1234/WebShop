import { z } from "zod";

/** 邮箱账号统一小写；自定义 ID 保持原样 */
export function normalizeAccountId(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.includes("@")) {
    return trimmed.toLowerCase();
  }
  return trimmed;
}

/** 登录标识：真实邮箱或自定义账号，不含空格 */
export const accountIdSchema = z
  .string()
  .transform(normalizeAccountId)
  .pipe(
    z
      .string()
      .min(2, "账号至少 2 个字符")
      .max(64, "账号最多 64 个字符")
      .refine((value) => !/\s/.test(value), "账号不能包含空格")
  );

export const credentialsSchema = z.object({
  email: accountIdSchema,
  password: z.string().min(6),
});