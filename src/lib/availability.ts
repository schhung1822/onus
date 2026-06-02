import { prisma } from "./prisma";
import { maskName, maskPhone } from "./privacy";

export interface TimeSlot {
  startTime: string; // ISO string
  endTime: string;   // ISO string
  status: "AVAILABLE" | "PENDING" | "BOOKED";
  bookingStatus?: string;
  maskedCustomerName?: string;
  maskedCustomerPhone?: string;
}

/**
 * Generates slots for a trainer on a specific date (YYYY-MM-DD), checking for overlapping bookings
 */
export async function getSlotsForTrainer(
  serviceId: string,
  trainerId: string,
  dateStr: string
): Promise<TimeSlot[]> {
  // 1. Fetch service & trainer
  const service = await prisma.service.findFirst({
    where: { id: serviceId, isActive: true },
  });
  if (!service) {
    throw new Error("Dịch vụ không tồn tại hoặc đã ngừng hoạt động.");
  }

  const trainer = await prisma.trainer.findFirst({
    where: { id: trainerId, isActive: true },
  });
  if (!trainer) {
    throw new Error("Huấn luyện viên không tồn tại hoặc đã dừng hoạt động.");
  }

  // Double check trainer support for this service
  const trainerSupportsService = await prisma.trainerService.findUnique({
    where: {
      trainerId_serviceId: {
        trainerId,
        serviceId,
      },
    },
  });
  if (!trainerSupportsService) {
    throw new Error("Huấn luyện viên không hỗ trợ dịch vụ đã chọn.");
  }

  const durationMin = service.durationMinutes;

  // 2. Fetch trainer availability for that date.
  // Specific date rules override weekly recurring rules.
  const specificDateRules = await prisma.trainerAvailability.findMany({
    where: {
      trainerId,
      specificDate: dateStr,
    },
    orderBy: { startTime: "asc" },
  });

  let availabilities = specificDateRules.filter((item) => item.isAvailable);

  // A configured specific date overrides weekly recurring rules. If every
  // specific-date rule is unavailable, the PT is off that day.
  if (specificDateRules.length > 0 && availabilities.length === 0) {
    return [];
  }

  if (availabilities.length === 0) {
    const parsedDate = new Date(`${dateStr}T00:00:00`);
    const dayOfWeek = parsedDate.getDay(); // 0 (Sunday) to 6 (Saturday)
    availabilities = await prisma.trainerAvailability.findMany({
      where: {
        trainerId,
        dayOfWeek,
        specificDate: null,
        isAvailable: true,
      },
      orderBy: { startTime: "asc" },
    });
  }

  // If no availability is configured at all, return empty slots
  if (availabilities.length === 0) {
    return [];
  }

  // 3. Generate raw time slots in every availability range [startTime, endTime]
  const slots: TimeSlot[] = [];
  for (const availability of availabilities) {
    const startHM = availability.startTime.split(":");
    const endHM = availability.endTime.split(":");
    if (startHM.length !== 2 || endHM.length !== 2) {
      continue;
    }

    const startTimeObj = new Date(`${dateStr}T${availability.startTime}:00.000Z`);
    const endTimeObj = new Date(`${dateStr}T${availability.endTime}:00.000Z`);

    let currentSlotStart = new Date(startTimeObj.getTime());

    while (currentSlotStart.getTime() + durationMin * 60 * 1000 <= endTimeObj.getTime()) {
      const currentSlotEnd = new Date(currentSlotStart.getTime() + durationMin * 60 * 1000);

      slots.push({
        startTime: currentSlotStart.toISOString(),
        endTime: currentSlotEnd.toISOString(),
        status: "AVAILABLE",
      });

      currentSlotStart = new Date(currentSlotStart.getTime() + durationMin * 60 * 1000);
    }
  }

  // 4. Fetch all taking up schedules (APPROVED or PENDING) on that specific day
  const dayStart = new Date(`${dateStr}T00:00:00.000Z`);
  const dayEnd = new Date(`${dateStr}T23:59:59.999Z`);

  const bookings = await prisma.booking.findMany({
    where: {
      trainerId,
      status: {
        in: ["PENDING", "APPROVED"],
      },
      startTime: {
        gte: dayStart,
      },
      endTime: {
        lte: dayEnd,
      },
    },
  });

  // 5. Check overlapping and mask details for matching slots
  for (const slot of slots) {
    const slotS = new Date(slot.startTime).getTime();
    const slotE = new Date(slot.endTime).getTime();

    const overlapping = bookings.find((b) => {
      const bS = new Date(b.startTime).getTime();
      const bE = new Date(b.endTime).getTime();
      // Overlap condition: existing.startTime < newEndTime && existing.endTime > newStartTime
      return bS < slotE && bE > slotS;
    });

    if (overlapping) {
      slot.status = overlapping.status === "PENDING" ? "PENDING" : "BOOKED";
      slot.bookingStatus = overlapping.status;
      slot.maskedCustomerName = maskName(overlapping.customerName);
      slot.maskedCustomerPhone = maskPhone(overlapping.customerPhone);
    }
  }

  return slots;
}
