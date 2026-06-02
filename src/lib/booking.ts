import { prisma } from "./prisma";
import { createBookingSchema } from "./validators";

export interface BookingInput {
  userId?: string;
  branchId: string;
  serviceId: string;
  trainerId: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  customerMessage?: string;
}

/**
 * Validates and saves a new session booking under a transaction
 */
export async function createBooking(input: BookingInput) {
  // 1. Structural schema verification using Zod
  const validated = createBookingSchema.parse(input);

  const startUtc = new Date(validated.startTime);
  const endUtc = new Date(validated.endTime);

  // 2. Chronological constraint: Must be in future
  if (startUtc.getTime() <= Date.now()) {
    throw new Error("Thời gian đặt lịch phải ở trong tương lai.");
  }

  if (startUtc.getTime() >= endUtc.getTime()) {
    throw new Error("Thời gian bắt đầu phải trước thời gian kết thúc.");
  }

  // Use atomic transaction to query and insert reliably
  return await prisma.$transaction(async (tx) => {
    // 3. Find service and snapshots
    const branch = await tx.branch.findFirst({
      where: { id: validated.branchId, isActive: true },
    });
    if (!branch) {
      throw new Error("Chi nhánh không tồn tại hoặc đã ngừng hoạt động.");
    }

    const service = await tx.service.findFirst({
      where: { id: validated.serviceId, isActive: true },
    });
    if (!service) {
      throw new Error("Dịch vụ không tồn tại hoặc đã ngừng hoạt động.");
    }

    // 4. Find trainer
    const trainer = await tx.trainer.findFirst({
      where: { id: validated.trainerId, branchId: validated.branchId, isActive: true },
    });
    if (!trainer) {
      throw new Error("Huấn luyện viên không tồn tại hoặc đã dừng hoạt động.");
    }

    // 5. Verify service-trainer compatibility
    const supports = await tx.trainerService.findUnique({
      where: {
        trainerId_serviceId: {
          trainerId: validated.trainerId,
          serviceId: validated.serviceId,
        },
      },
    });
    if (!supports) {
      throw new Error("Huấn luyện viên này không hỗ trợ dịch vụ đã chọn.");
    }

    // 6. Verify duration compliance
    const durationMinutesRequired = service.durationMinutes;
    const bookingMinutes = Math.round((endUtc.getTime() - startUtc.getTime()) / (1000 * 60));
    if (bookingMinutes !== durationMinutesRequired) {
      throw new Error(
        `Độ dài buổi tập không chính xác. Yêu cầu: ${durationMinutesRequired} phút, thực tế: ${bookingMinutes} phút.`
      );
    }

    // 7. Overlap checking (strictly enforcing: existing.startTime < newEndTime && existing.endTime > newStartTime)
    const overlapping = await tx.booking.findFirst({
      where: {
        trainerId: validated.trainerId,
        status: {
          in: ["PENDING", "APPROVED"],
        },
        startTime: {
          lt: endUtc,
        },
        endTime: {
          gt: startUtc,
        },
      },
    });

    if (overlapping) {
      throw new Error("Khung giờ này đã có người đặt. Vui lòng chọn khung giờ khác.");
    }

    // 8. Determine final user details
    let finalName = validated.customerName || "";
    let finalPhone = validated.customerPhone || "";
    let finalEmail = validated.customerEmail || "";

    if (validated.userId) {
      // Logged in user, lookup details to save snapshots
      const loggedUser = await tx.user.findUnique({
        where: { id: validated.userId },
      });
      if (!loggedUser) {
        throw new Error("Tài khoản người dùng đặt lịch không tồn tại.");
      }
      finalName = loggedUser.name;
      finalPhone = loggedUser.phone || finalPhone;
      finalEmail = loggedUser.email || finalEmail;
    }

    if (!finalName || !finalPhone || !finalEmail) {
      throw new Error("Thiếu thông tin liên hệ của khách hàng (Họ tên, SĐT hoặc Email).");
    }

    // 9. Persist booking database-level snapshot
    const booking = await tx.booking.create({
      data: {
        userId: validated.userId || null,
        branchId: validated.branchId,
        trainerId: validated.trainerId,
        serviceId: validated.serviceId,
        customerName: finalName,
        customerPhone: finalPhone,
        customerEmail: finalEmail,
        startTime: startUtc,
        endTime: endUtc,
        status: "PENDING",
        customerMessage: validated.customerMessage || null,
        priceSnapshot: service.price,
        serviceNameSnapshot: service.name,
        serviceDurationSnapshot: service.durationMinutes,
      },
    });

    return {
      success: true,
      bookingId: booking.id,
      message: "Đặt lịch thành công. Lịch của bạn đang chờ xác nhận.",
    };
  });
}
