export const viAuthCopy = {
  metadataTitle: "Tạo tài khoản | Home Vision",
  formLabel: "Đăng ký tài khoản",
  eyebrow: "Tài khoản Home Vision",
  title: "Lưu lại hành trình làm rõ nhu cầu của gia đình.",
  introduction:
    "Tạo tài khoản để tiếp tục từ kết quả kiểm tra mức độ phù hợp. Thông tin bạn đã trả lời trên thiết bị này vẫn được giữ nguyên.",
  emailLabel: "Email",
  emailHint: "Dùng email bạn muốn gắn với hồ sơ ngôi nhà.",
  passwordLabel: "Mật khẩu",
  passwordHint:
    "Ít nhất 12 ký tự. Khoảng trắng trong mật khẩu được giữ nguyên.",
  submit: "Tạo tài khoản",
  submitting: "Đang tạo tài khoản…",
  successLabel: "Đăng ký đã được tiếp nhận",
  successTitle: "Tài khoản đang chờ xác minh.",
  successBody:
    "Hãy mở email xác minh trong Mailtrap Sandbox ở môi trường phát triển. Kết quả chuẩn bị của bạn vẫn còn trên thiết bị này.",
  verificationMetadataTitle: "Xác minh email | Home Vision",
  verificationTitle: "Xác minh email để tiếp tục.",
  verificationLoading: "Đang xác minh liên kết…",
  verificationSuccessTitle: "Email đã được xác minh.",
  verificationSuccessBody: "Bạn có thể tiếp tục với Home DNA của gia đình.",
  verificationInvalid:
    "Liên kết này không hợp lệ hoặc đã hết hạn. Hãy yêu cầu một liên kết mới.",
  verificationRateLimited: "Bạn đã thử quá nhiều lần. Vui lòng thử lại sau.",
  continueToHomeDna: "Tiếp tục Home DNA",
  emailInvalid: "Email chưa đúng định dạng.",
  passwordInvalid: "Mật khẩu cần có ít nhất 12 ký tự.",
  rateLimited: (minutes: number) =>
    `Bạn đã thử quá nhiều lần. Vui lòng thử lại sau ${minutes} phút.`,
  genericError: "Chưa thể tạo tài khoản lúc này. Vui lòng thử lại.",
  back: "Quay lại kết quả kiểm tra",
} as const;
