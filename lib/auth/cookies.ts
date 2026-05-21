import { cookies } from "next/headers";

export type UserType = "student" | "teacher" | "training_center";
export const USER_TYPE: UserType[] = ["student", "teacher", "training_center"];

const ONE_DAY = 60 * 60 * 24;
const SEVEN_DAYS = ONE_DAY * 7;

function baseCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

export async function setAuthCookies(
  token: string,
  refreshToken: string | undefined,
  rememberMe: boolean
) {
  const store = await cookies();

  store.set("authToken", token, {
    ...baseCookieOptions(),
    ...(rememberMe ? { maxAge: ONE_DAY } : {}),
  });

  if (rememberMe && refreshToken) {
    store.set("refreshToken", refreshToken, {
      ...baseCookieOptions(),
      maxAge: SEVEN_DAYS,
    });
  }
}

export async function setUserRoleCookie(userType: UserType) {
  const store = await cookies();
  store.set("userRole", userType, {
    ...baseCookieOptions(),
    maxAge: SEVEN_DAYS,
  });
}

export async function clearAuthCookies() {
  const store = await cookies();
  store.delete("authToken");
  store.delete("refreshToken");
  store.delete("userRole");
}
