export const authSessionCopy = {
  vi: {
    checking: "Đang kiểm tra phiên đăng nhập…",
    signedInAs: (email: string) => `Đã đăng nhập: ${email}`,
    signedOut: "Chưa đăng nhập",
    login: "Đăng nhập",
    logout: "Đăng xuất",
    loggingOut: "Đang đăng xuất…",
  },
  en: {
    checking: "Checking your session…",
    signedInAs: (email: string) => `Signed in as ${email}`,
    signedOut: "Not signed in",
    login: "Sign in",
    logout: "Sign out",
    loggingOut: "Signing out…",
  },
} as const;
