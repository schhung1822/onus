import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().min(2, "Vui lòng nhập họ tên (tối thiểu 2 ký tự)"),
    phone: z
      .string()
      .optional()
      .transform((val) => (val === "" ? undefined : val)),
    email: z
      .string()
      .optional()
      .transform((val) => (val === "" ? undefined : val)),
    password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
  })
  .refine((data) => data.phone || data.email, {
    message: "Vui lòng nhập số điện thoại hoặc email",
    path: ["phone"], // point to phone or highlight in form
  });

export const loginSchema = z.object({
  identifier: z.string().min(1, "Vui lòng nhập email hoặc số điện thoại"),
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export const createBookingSchema = z
  .object({
    userId: z.string().optional(),
    branchId: z.string().min(1, "Vui lòng chọn chi nhánh"),
    serviceId: z.string().min(1, "Vui lòng chọn dịch vụ"),
    trainerId: z.string().min(1, "Vui lòng chọn huấn luyện viên"),
    customerName: z.string().optional(),
    customerPhone: z.string().optional(),
    customerEmail: z.string().optional(),
    startTime: z.string().min(1, "Vui lòng chọn khung giờ bắt đầu"),
    endTime: z.string().min(1, "Vui lòng chọn khung giờ kết thúc"),
    customerMessage: z.string().max(500, "Lời nhắn không quá 500 ký tự").optional(),
  })
  .refine(
    (data) => {
      // If client is not logged in (no userId), Name/Phone/Email are required
      if (!data.userId) {
        if (!data.customerName || data.customerName.trim().length < 2) return false;
        if (!data.customerPhone || !/^(0|\+84)(\d{9,10})$/.test(data.customerPhone)) return false;
        if (!data.customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.customerEmail)) return false;
      }
      return true;
    },
    {
      message: "Khách chưa đăng nhập cần điền đúng Họ tên (>=2 ký tự), SĐT (9-10 số) và Email.",
      path: ["customerName"],
    }
  );
