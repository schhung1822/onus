import "dotenv/config";
import express from "express";
import fs from "fs/promises";
import path from "path";
import { createServer as createViteServer } from "vite";
import { prisma } from "./src/lib/prisma";
import { hashPassword, verifyPassword, generateToken, verifyToken } from "./src/lib/auth";
import { registerSchema, loginSchema } from "./src/lib/validators";
import { getSlotsForTrainer } from "./src/lib/availability";
import { createBooking } from "./src/lib/booking";

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: "8mb" }));
app.use("/upload", express.static(path.join(process.cwd(), "public", "upload")));

// Express Middleware to authenticate sessions from Authorization header
const authenticateUser = (req: any, res: any, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      req.user = null;
      return next();
    }
    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    req.user = null;
    next();
  }
};

app.use(authenticateUser);

const requireAdmin = (req: any, res: any, next: any) => {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Bạn không có quyền truy cập khu vực quản trị." });
  }
  next();
};

const staffRoles = new Set(["ADMIN", "PT", "SALE"]);

const requireStaff = (req: any, res: any, next: any) => {
  const role = String(req.user?.role || "").toUpperCase();
  if (!req.user || !staffRoles.has(role)) {
    return res.status(403).json({ error: "Báº¡n khÃ´ng cÃ³ quyá»n truy cáº­p khu vá»±c quáº£n trá»‹." });
  }
  next();
};

const normalizeRole = (role: unknown) => {
  const normalized = String(role || "CUSTOMER").toUpperCase();
  return ["ADMIN", "PT", "SALE", "CUSTOMER"].includes(normalized) ? normalized : "CUSTOMER";
};

const normalizeEmpty = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : value;

const slugifyFilePart = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "trainer";

const saveTrainerAvatar = async (dataUrl: string, fileName?: string) => {
  const match = dataUrl.match(/^data:(image\/(?:png|jpe?g|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    throw new Error("Ảnh đại diện phải là PNG, JPG, WEBP hoặc GIF.");
  }

  const mime = match[1];
  const extByMime: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error("Ảnh đại diện không được vượt quá 5MB.");
  }

  const uploadDir = path.join(process.cwd(), "public", "upload", "trainers");
  await fs.mkdir(uploadDir, { recursive: true });
  const baseName = slugifyFilePart(path.parse(fileName || "trainer-avatar").name);
  const filePath = path.join(uploadDir, `${Date.now()}-${baseName}.${extByMime[mime]}`);
  await fs.writeFile(filePath, buffer);
  return `/upload/trainers/${path.basename(filePath)}`;
};

/**
 * Endpoint for self-checking user session
 */
app.get("/api/auth/me", (req: any, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Chưa đăng nhập" });
  }
  res.json({ user: req.user });
});

/**
 * REGISTER ROUTE: POST /api/auth/register
 */
app.post("/api/auth/register", async (req: any, res: any) => {
  try {
    const body = registerSchema.parse(req.body);

    const email = body.email || null;
    const phone = body.phone || null;

    if (!email && !phone) {
      return res.status(400).json({ error: "Vui lòng nhập số điện thoại hoặc email" });
    }

    // Check collisions
    if (email) {
      const existingEmail = await prisma.user.findUnique({ where: { email } });
      if (existingEmail) {
        return res.status(400).json({ error: "Email này đã được đăng ký tài khoản" });
      }
    }

    if (phone) {
      const existingPhone = await prisma.user.findUnique({ where: { phone } });
      if (existingPhone) {
        return res.status(400).json({ error: "Số điện thoại này đã được đăng ký tài khoản" });
      }
    }

    // Hash password & create user
    const passwordHash = await hashPassword(body.password);
    const newUser = await prisma.user.create({
      data: {
        name: body.name,
        email,
        phone,
        passwordHash,
        role: "CUSTOMER",
      },
    });

    const { passwordHash: _, ...userWithoutPassword } = newUser;
    const token = generateToken({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
    });

    return res.status(201).json({
      success: true,
      message: "Đăng ký tài khoản thành công!",
      user: userWithoutPassword,
      token,
    });
  } catch (err: any) {
    if (err.issues) {
      return res.status(400).json({ error: err.issues[0]?.message || "Thông tin không hợp lệ" });
    }
    console.error("Register Error:", err);
    return res.status(500).json({ error: "Đã xảy ra lỗi trên máy chủ" });
  }
});

/**
 * LOGIN ROUTE: POST /api/auth/login
 */
app.post("/api/auth/login", async (req: any, res: any) => {
  try {
    const body = loginSchema.parse(req.body);

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: body.identifier }, { phone: body.identifier }],
      },
    });

    if (!user) {
      return res.status(401).json({ error: "Tài khoản hoặc mật khẩu không chính xác" });
    }

    const matches = await verifyPassword(body.password, user.passwordHash);
    if (!matches) {
      return res.status(401).json({ error: "Tài khoản hoặc mật khẩu không chính xác" });
    }

    const { passwordHash: _, ...userWithoutPassword } = user;
    const token = generateToken({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    });

    return res.json({
      success: true,
      message: "Đăng nhập thành công!",
      user: userWithoutPassword,
      token,
    });
  } catch (err: any) {
    if (err.issues) {
      return res.status(400).json({ error: err.issues[0]?.message || "Thông tin không hợp lệ" });
    }
    console.error("Login Error:", err);
    return res.status(500).json({ error: "Đã xảy ra lỗi trên máy chủ" });
  }
});

/**
 * GET CATEGORIES AND SERVICES: GET /api/services
 */
app.get("/api/services", async (req: any, res: any) => {
  try {
    const categories = await prisma.serviceCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        services: {
          where: { isActive: true },
        },
      },
    });
    return res.json(categories);
  } catch (err) {
    console.error("Get Services error:", err);
    return res.status(500).json({ error: "Không thể lấy danh sách dịch vụ" });
  }
});

/**
 * GET SERVICE BY SLUG: GET /api/services/:slug
 */
app.get("/api/services/:slug", async (req: any, res: any) => {
  try {
    const { slug } = req.params;
    const service = await prisma.service.findFirst({
      where: { slug, isActive: true },
      include: {
        trainerServices: {
          include: {
            trainer: {
              include: {
                branch: true,
              },
            },
          },
        },
      },
    });

    if (!service) {
      return res.status(404).json({ error: "Không tìm thấy dịch vụ tương ứng" });
    }

    // Filter active and eligible trainers
    const trainers = service.trainerServices
      .map((ts) => ts.trainer)
      .filter((t) => t.isActive);

    return res.json({
      ...service,
      trainers,
    });
  } catch (err) {
    console.error("Get Service details error:", err);
    return res.status(500).json({ error: "Không thể lấy thông tin chi tiết dịch vụ" });
  }
});

app.get("/api/branches", async (req: any, res: any) => {
  try {
    const branches = await prisma.branch.findMany({
      where: { isActive: true },
      orderBy: { code: "asc" },
    });
    return res.json(branches);
  } catch (err) {
    console.error("Get Branches error:", err);
    return res.status(500).json({ error: "Không thể lấy danh sách chi nhánh" });
  }
});

/**
 * GET ALL TRAINERS: GET /api/trainers
 */
app.get("/api/trainers", async (req: any, res: any) => {
  try {
    const { serviceId, branchId } = req.query;

    const queryFilters: any = { isActive: true };
    if (branchId && typeof branchId === "string") {
      queryFilters.branchId = branchId;
    }

    if (serviceId && typeof serviceId === "string") {
      queryFilters.trainerServices = {
        some: {
          serviceId,
        },
      };
    }

    const trainers = await prisma.trainer.findMany({
      where: queryFilters,
      include: {
        branch: true,
        trainerServices: {
          include: {
            service: true,
          },
        },
      },
    });

    return res.json(trainers);
  } catch (err) {
    console.error("Get Trainers error:", err);
    return res.status(500).json({ error: "Không thể lấy danh sách HLV" });
  }
});

/**
 * GET TRAINER BY SLUG: GET /api/trainers/:slug
 */
app.get("/api/trainers/:slug", async (req: any, res: any) => {
  try {
    const { slug } = req.params;
    const trainer = await prisma.trainer.findFirst({
      where: { slug, isActive: true },
      include: {
        branch: true,
        trainerServices: {
          include: {
            service: {
              include: {
                category: true,
              },
            },
          },
        },
      },
    });

    if (!trainer) {
      return res.status(404).json({ error: "Không tìm thấy huấn luyện viên tương ứng" });
    }

    const services = trainer.trainerServices
      .map((ts) => ts.service)
      .filter((s) => s.isActive);

    return res.json({
      ...trainer,
      services,
    });
  } catch (err) {
    console.error("Get Trainer details error:", err);
    return res.status(500).json({ error: "Không thể lấy thông tin chi tiết HLV" });
  }
});

/**
 * GET TIME SLOTS: GET /api/slots
 */
app.get("/api/slots", async (req: any, res: any) => {
  try {
    const { serviceId, trainerId, date } = req.query;

    if (!serviceId || !trainerId || !date) {
      return res.status(400).json({ error: "Vui lòng nhập đầy đủ các thông số: serviceId, trainerId, date (YYYY-MM-DD)." });
    }

    const slots = await getSlotsForTrainer(
      String(serviceId),
      String(trainerId),
      String(date)
    );

    return res.json(slots);
  } catch (err: any) {
    console.error("Get slots error:", err);
    return res.status(400).json({ error: err.message || "Đã xảy ra lỗi khi tạo lịch tập." });
  }
});

/**
 * GET USER BOOKINGS: GET /api/bookings/my
 */
app.get("/api/bookings/my", async (req: any, res: any) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Vui lòng đăng nhập để xem lịch hẹn đặt chỗ của bạn." });
    }

    const myBookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      orderBy: { startTime: "desc" },
      include: {
        branch: true,
        trainer: true,
        service: true,
      },
    });

    return res.json(myBookings);
  } catch (err) {
    console.error("Get Bookings Error:", err);
    return res.status(500).json({ error: "Đã xảy ra lỗi khi lấy danh sách đặt lịch." });
  }
});

/**
 * CREATE BOOKING: POST /api/bookings
 */
app.post("/api/bookings", async (req: any, res: any) => {
  try {
    const body = req.body;

    // Attach userId dynamically if token session is detected
    if (req.user) {
      body.userId = req.user.id;
    }

    const result = await createBooking(body);
    return res.status(201).json(result);
  } catch (err: any) {
    if (err.issues) {
      return res.status(400).json({ error: err.issues[0]?.message || "Thông tin đặt lịch không hợp lệ" });
    }
    console.error("Create Booking Error:", err);
    return res.status(400).json({ error: err.message || "Lỗi máy chủ khi tạo lịch đặt." });
  }
});

app.get("/api/admin/summary", requireStaff, async (req: any, res: any) => {
  try {
    const [users, customers, admins, pts, sales, services, trainers, branches, bookings, pendingBookings] =
      await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: "CUSTOMER" } }),
        prisma.user.count({ where: { role: "ADMIN" } }),
        prisma.user.count({ where: { role: "PT" } }),
        prisma.user.count({ where: { role: "SALE" } }),
        prisma.service.count(),
        prisma.trainer.count(),
        prisma.branch.count(),
        prisma.booking.count(),
        prisma.booking.count({ where: { status: "PENDING" } }),
      ]);

    return res.json({
      users,
      customers,
      admins,
      pts,
      sales,
      services,
      trainers,
      branches,
      bookings,
      pendingBookings,
    });
  } catch (err: any) {
    console.error("Admin summary error:", err);
    return res.status(500).json({ error: err.message || "Không thể tải dữ liệu quản trị." });
  }
});

app.get("/api/admin/users", requireStaff, async (req: any, res: any) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        bookings: {
          select: {
            id: true,
            status: true,
            priceSnapshot: true,
            startTime: true,
            createdAt: true,
          },
        },
      },
    });
    return res.json(users);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Không thể tải tài khoản." });
  }
});

app.put("/api/admin/users/:id", requireAdmin, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const { name, phone, email, password, role } = req.body || {};
    const data: any = {};

    if (name !== undefined) {
      if (!name || String(name).trim().length < 2) {
        return res.status(400).json({ error: "Tên tài khoản phải có ít nhất 2 ký tự." });
      }
      data.name = String(name).trim();
    }
    if (phone !== undefined) data.phone = normalizeEmpty(phone) as string | null;
    if (email !== undefined) data.email = normalizeEmpty(email) as string | null;
    if (role !== undefined) data.role = normalizeRole(role);
    if (password !== undefined && String(password).trim() !== "") {
      if (String(password).length < 6) {
        return res.status(400).json({ error: "Mật khẩu phải có ít nhất 6 ký tự." });
      }
      data.passwordHash = await hashPassword(String(password));
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        bookings: {
          select: {
            id: true,
            status: true,
            priceSnapshot: true,
            startTime: true,
            createdAt: true,
          },
        },
      },
    });

    return res.json({ success: true, user });
  } catch (err: any) {
    console.error("Admin update user error:", err);
    return res.status(400).json({ error: err.message || "Không thể cập nhật tài khoản." });
  }
});

app.post("/api/admin/users", requireAdmin, async (req: any, res: any) => {
  try {
    const { name, phone, email, password, role } = req.body || {};
    const normalizedRole = normalizeRole(role);

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ error: "Tên tài khoản phải có ít nhất 2 ký tự." });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: "Mật khẩu phải có ít nhất 6 ký tự." });
    }
    if (!phone && !email) {
      return res.status(400).json({ error: "Cần nhập email hoặc số điện thoại." });
    }

    const passwordHash = await hashPassword(String(password));
    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        phone: normalizeEmpty(phone) as string | null,
        email: normalizeEmpty(email) as string | null,
        passwordHash,
        role: normalizedRole,
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return res.status(201).json({ success: true, user });
  } catch (err: any) {
    console.error("Admin create user error:", err);
    return res.status(400).json({ error: err.message || "Không thể tạo tài khoản." });
  }
});

app.get("/api/admin/branches", requireStaff, async (req: any, res: any) => {
  try {
    const branches = await prisma.branch.findMany({
      orderBy: { code: "asc" },
      include: {
        trainers: {
          select: { id: true, name: true, isActive: true },
        },
        bookings: {
          select: { id: true, status: true, startTime: true },
        },
      },
    });
    return res.json(branches);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Không thể tải chi nhánh." });
  }
});

app.post("/api/admin/branches", requireAdmin, async (req: any, res: any) => {
  try {
    const { name, code, address, city, mapUrl, isActive } = req.body || {};
    if (!name || !code || !address) {
      return res.status(400).json({ error: "Tên, mã và địa chỉ chi nhánh là bắt buộc." });
    }

    const branch = await prisma.branch.create({
      data: {
        name: String(name).trim(),
        code: String(code).trim(),
        address: String(address).trim(),
        city: normalizeEmpty(city) as string | null,
        mapUrl: normalizeEmpty(mapUrl) as string | null,
        isActive: isActive === undefined ? true : Boolean(isActive),
      },
    });
    return res.status(201).json({ success: true, branch });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể tạo chi nhánh." });
  }
});

app.put("/api/admin/branches/:id", requireAdmin, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const { name, code, address, city, mapUrl, isActive } = req.body || {};
    const branch = await prisma.branch.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(code !== undefined ? { code: String(code).trim() } : {}),
        ...(address !== undefined ? { address: String(address).trim() } : {}),
        ...(city !== undefined ? { city: normalizeEmpty(city) as string | null } : {}),
        ...(mapUrl !== undefined ? { mapUrl: normalizeEmpty(mapUrl) as string | null } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
    });
    return res.json({ success: true, branch });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể cập nhật chi nhánh." });
  }
});

app.delete("/api/admin/branches/:id", requireAdmin, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    await prisma.branch.delete({ where: { id } });
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "KhÃ´ng thá»ƒ xÃ³a chi nhÃ¡nh." });
  }
});

app.get("/api/admin/categories", requireStaff, async (req: any, res: any) => {
  try {
    const categories = await prisma.serviceCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: { services: { orderBy: { createdAt: "desc" } } },
    });
    return res.json(categories);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Không thể tải danh mục." });
  }
});

app.post("/api/admin/categories", requireAdmin, async (req: any, res: any) => {
  try {
    const { name, slug, description, sortOrder } = req.body || {};
    if (!name || !slug) {
      return res.status(400).json({ error: "Tên và slug danh mục là bắt buộc." });
    }

    const category = await prisma.serviceCategory.create({
      data: {
        name: String(name).trim(),
        slug: String(slug).trim(),
        description: normalizeEmpty(description) as string | null,
        sortOrder: Number(sortOrder || 0),
      },
    });
    return res.status(201).json({ success: true, category });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể tạo danh mục." });
  }
});

app.post("/api/admin/services", requireAdmin, async (req: any, res: any) => {
  try {
    const { categoryId, name, slug, description, durationMinutes, price } = req.body || {};
    if (!categoryId || !name || !slug || !durationMinutes || price === undefined) {
      return res.status(400).json({ error: "Thiếu thông tin dịch vụ bắt buộc." });
    }

    const service = await prisma.service.create({
      data: {
        categoryId,
        name: String(name).trim(),
        slug: String(slug).trim(),
        description: normalizeEmpty(description) as string | null,
        durationMinutes: Number(durationMinutes),
        price: Number(price),
      },
    });
    return res.status(201).json({ success: true, service });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể tạo dịch vụ." });
  }
});

app.put("/api/admin/services/:id", requireAdmin, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const { name, slug, description, durationMinutes, price, isActive, categoryId } = req.body || {};
    const service = await prisma.service.update({
      where: { id },
      data: {
        ...(categoryId ? { categoryId } : {}),
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(slug !== undefined ? { slug: String(slug).trim() } : {}),
        ...(description !== undefined ? { description: normalizeEmpty(description) as string | null } : {}),
        ...(durationMinutes !== undefined ? { durationMinutes: Number(durationMinutes) } : {}),
        ...(price !== undefined ? { price: Number(price) } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
    });
    return res.json({ success: true, service });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể cập nhật dịch vụ." });
  }
});

app.get("/api/admin/trainers", requireStaff, async (req: any, res: any) => {
  try {
    const trainers = await prisma.trainer.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        branch: true,
        trainerServices: {
          include: { service: true },
        },
      },
    });
    return res.json(trainers);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Không thể tải HLV." });
  }
});

app.post("/api/admin/trainers/avatar", requireAdmin, async (req: any, res: any) => {
  try {
    const { dataUrl, fileName } = req.body || {};
    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ error: "Vui lòng chọn ảnh đại diện hợp lệ." });
    }

    const avatarUrl = await saveTrainerAvatar(dataUrl, typeof fileName === "string" ? fileName : undefined);
    return res.status(201).json({ success: true, avatarUrl });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể tải ảnh đại diện." });
  }
});

app.post("/api/admin/trainers", requireAdmin, async (req: any, res: any) => {
  try {
    const {
      name,
      branchId,
      slug,
      avatarUrl,
      bio,
      specialties,
      experienceYears,
      pricePerSession,
      gender,
      serviceIds,
    } = req.body || {};

    if (!name || !slug) {
      return res.status(400).json({ error: "Tên và slug HLV là bắt buộc." });
    }

    const trainer = await prisma.trainer.create({
      data: {
        name: String(name).trim(),
        branchId: normalizeEmpty(branchId) as string | null,
        slug: String(slug).trim(),
        avatarUrl: normalizeEmpty(avatarUrl) as string | null,
        bio: normalizeEmpty(bio) as string | null,
        specialties: normalizeEmpty(specialties) as string | null,
        experienceYears: Number(experienceYears || 0),
        pricePerSession: Number(pricePerSession || 0),
        gender: normalizeEmpty(gender) as string | null,
        trainerServices: Array.isArray(serviceIds)
          ? {
              create: serviceIds.map((serviceId: string) => ({
                service: { connect: { id: serviceId } },
              })),
            }
          : undefined,
      },
      include: { branch: true, trainerServices: { include: { service: true } } },
    });

    return res.status(201).json({ success: true, trainer });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể tạo HLV." });
  }
});

app.put("/api/admin/trainers/:id", requireAdmin, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const { isActive, name, branchId, slug, avatarUrl, bio, specialties, experienceYears, pricePerSession, gender, serviceIds } =
      req.body || {};

    const trainer = await prisma.$transaction(async (tx) => {
      const updatedTrainer = await tx.trainer.update({
        where: { id },
        data: {
          ...(name !== undefined ? { name: String(name).trim() } : {}),
          ...(branchId !== undefined ? { branchId: normalizeEmpty(branchId) as string | null } : {}),
          ...(slug !== undefined ? { slug: String(slug).trim() } : {}),
          ...(avatarUrl !== undefined ? { avatarUrl: normalizeEmpty(avatarUrl) as string | null } : {}),
          ...(bio !== undefined ? { bio: normalizeEmpty(bio) as string | null } : {}),
          ...(specialties !== undefined ? { specialties: normalizeEmpty(specialties) as string | null } : {}),
          ...(experienceYears !== undefined ? { experienceYears: Number(experienceYears) } : {}),
          ...(pricePerSession !== undefined ? { pricePerSession: Number(pricePerSession) } : {}),
          ...(gender !== undefined ? { gender: normalizeEmpty(gender) as string | null } : {}),
          ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
        },
      });

      if (Array.isArray(serviceIds)) {
        await tx.trainerService.deleteMany({ where: { trainerId: id } });
        if (serviceIds.length > 0) {
          await tx.trainerService.createMany({
            data: serviceIds.map((serviceId: string) => ({ trainerId: id, serviceId })),
            skipDuplicates: true,
          });
        }
      }

      return tx.trainer.findUnique({
        where: { id: updatedTrainer.id },
        include: { branch: true, trainerServices: { include: { service: true } } },
      });
    });

    return res.json({ success: true, trainer });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể cập nhật HLV." });
  }
});

app.post("/api/admin/availabilities", requireAdmin, async (req: any, res: any) => {
  try {
    const { trainerId, dayOfWeek, specificDate, startTime, endTime, slotDurationMinutes, isAvailable } =
      req.body || {};

    if (!trainerId || !startTime || !endTime) {
      return res.status(400).json({ error: "Thiếu HLV hoặc giờ bắt đầu/kết thúc." });
    }

    const availability = await prisma.trainerAvailability.create({
      data: {
        trainerId,
        dayOfWeek: specificDate ? null : Number(dayOfWeek),
        specificDate: normalizeEmpty(specificDate) as string | null,
        startTime: String(startTime),
        endTime: String(endTime),
        slotDurationMinutes: Number(slotDurationMinutes || 60),
        isAvailable: isAvailable === undefined ? true : Boolean(isAvailable),
      },
    });

    return res.status(201).json({ success: true, availability });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể tạo lịch làm việc." });
  }
});

app.put("/api/admin/trainers/:id/work-schedule", requireAdmin, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const {
      year,
      month,
      workingDates,
      startTime = "08:00",
      endTime = "18:00",
      slotDurationMinutes = 60,
    } = req.body || {};

    const normalizedYear = Number(year);
    const normalizedMonth = Number(month);
    if (!normalizedYear || normalizedMonth < 1 || normalizedMonth > 12) {
      return res.status(400).json({ error: "Tháng/năm không hợp lệ." });
    }
    if (!Array.isArray(workingDates)) {
      return res.status(400).json({ error: "Danh sách ngày làm việc không hợp lệ." });
    }

    const trainer = await prisma.trainer.findUnique({ where: { id } });
    if (!trainer) {
      return res.status(404).json({ error: "Không tìm thấy HLV." });
    }

    const startDate = `${normalizedYear}-${String(normalizedMonth).padStart(2, "0")}-01`;
    const daysInMonth = new Date(normalizedYear, normalizedMonth, 0).getDate();
    const endDate = `${normalizedYear}-${String(normalizedMonth).padStart(2, "0")}-${String(daysInMonth).padStart(2, "0")}`;
    const workingDateSet = new Set(workingDates.map((value: unknown) => String(value)));
    const monthDates = Array.from({ length: daysInMonth }, (_, index) => {
      const day = String(index + 1).padStart(2, "0");
      return `${normalizedYear}-${String(normalizedMonth).padStart(2, "0")}-${day}`;
    });

    await prisma.$transaction(async (tx) => {
      await tx.trainerAvailability.deleteMany({
        where: {
          trainerId: id,
          specificDate: {
            gte: startDate,
            lte: endDate,
          },
        },
      });

      await tx.trainerAvailability.createMany({
        data: monthDates.map((specificDate) => ({
          trainerId: id,
          dayOfWeek: null,
          specificDate,
          startTime: String(startTime),
          endTime: String(endTime),
          slotDurationMinutes: Number(slotDurationMinutes || 60),
          isAvailable: workingDateSet.has(specificDate),
        })),
      });
    });

    const updatedTrainer = await prisma.trainer.findUnique({
      where: { id },
      include: {
        trainerServices: { include: { service: true } },
        availabilities: {
          orderBy: [{ specificDate: "asc" }, { dayOfWeek: "asc" }, { startTime: "asc" }],
        },
      },
    });

    return res.json({ success: true, trainer: updatedTrainer });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể cập nhật lịch làm việc của HLV." });
  }
});

app.delete("/api/admin/availabilities/:id", requireAdmin, async (req: any, res: any) => {
  try {
    await prisma.trainerAvailability.delete({ where: { id: req.params.id } });
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể xóa lịch làm việc." });
  }
});

app.get("/api/admin/bookings", requireStaff, async (req: any, res: any) => {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { startTime: "desc" },
      include: { branch: true, service: true, trainer: true, user: true },
    });
    return res.json(bookings);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Không thể tải lịch đặt." });
  }
});

app.post("/api/admin/bookings", requireAdmin, async (req: any, res: any) => {
  try {
    const status = String(req.body?.status || "PENDING").toUpperCase();
    const allowed = ["PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Trạng thái lịch tập không hợp lệ." });
    }

    const result = await createBooking({
      userId: req.body?.userId,
      branchId: req.body?.branchId,
      serviceId: req.body?.serviceId,
      trainerId: req.body?.trainerId,
      customerName: req.body?.customerName,
      customerPhone: req.body?.customerPhone,
      customerEmail: req.body?.customerEmail,
      startTime: req.body?.startTime,
      endTime: req.body?.endTime,
      customerMessage: req.body?.customerMessage,
    });

    const booking = await prisma.booking.update({
      where: { id: result.bookingId },
      data: { status },
      include: { branch: true, service: true, trainer: true, user: true },
    });

    return res.status(201).json({ success: true, booking });
  } catch (err: any) {
    if (err.issues) {
      return res.status(400).json({ error: err.issues[0]?.message || "Thông tin lịch tập không hợp lệ." });
    }
    return res.status(400).json({ error: err.message || "Không thể tạo lịch tập." });
  }
});

app.put("/api/admin/bookings/:id", requireAdmin, async (req: any, res: any) => {
  try {
    const allowed = ["PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"];
    const existing = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ error: "Không tìm thấy lịch tập." });
    }

    const branchId = req.body?.branchId || existing.branchId;
    const serviceId = req.body?.serviceId || existing.serviceId;
    const trainerId = req.body?.trainerId || existing.trainerId;
    const branch = await prisma.branch.findFirst({ where: { id: branchId, isActive: true } });
    if (!branch) {
      return res.status(400).json({ error: "Chi nhánh không tồn tại hoặc đã ngừng hoạt động." });
    }
    const service = await prisma.service.findFirst({ where: { id: serviceId, isActive: true } });
    if (!service) {
      return res.status(400).json({ error: "Dịch vụ không tồn tại hoặc đã ngừng hoạt động." });
    }

    const trainer = await prisma.trainer.findFirst({ where: { id: trainerId, branchId, isActive: true } });
    if (!trainer) {
      return res.status(400).json({ error: "HLV không tồn tại hoặc đã ngừng hoạt động." });
    }

    const supports = await prisma.trainerService.findUnique({
      where: { trainerId_serviceId: { trainerId, serviceId } },
    });
    if (!supports) {
      return res.status(400).json({ error: "HLV này không hỗ trợ dịch vụ đã chọn." });
    }

    const status = req.body?.status ? String(req.body.status).toUpperCase() : existing.status;
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Trạng thái lịch tập không hợp lệ." });
    }

    const startTime = req.body?.startTime ? new Date(req.body.startTime) : existing.startTime;
    const endTime = req.body?.endTime
      ? new Date(req.body.endTime)
      : new Date(startTime.getTime() + service.durationMinutes * 60 * 1000);

    if (startTime.getTime() >= endTime.getTime()) {
      return res.status(400).json({ error: "Thời gian bắt đầu phải trước thời gian kết thúc." });
    }

    if (["PENDING", "APPROVED"].includes(status)) {
      const overlapping = await prisma.booking.findFirst({
        where: {
          id: { not: req.params.id },
          trainerId,
          status: { in: ["PENDING", "APPROVED"] },
          startTime: { lt: endTime },
          endTime: { gt: startTime },
        },
      });
      if (overlapping) {
        return res.status(400).json({ error: "Khung giờ này đã có lịch tập khác." });
      }
    }

    let customerName = req.body?.customerName ?? existing.customerName;
    let customerPhone = req.body?.customerPhone ?? existing.customerPhone;
    let customerEmail = req.body?.customerEmail ?? existing.customerEmail;
    const userId = req.body?.userId === "" ? null : req.body?.userId ?? existing.userId;

    if (userId) {
      const customer = await prisma.user.findUnique({ where: { id: userId } });
      if (!customer) {
        return res.status(400).json({ error: "Khách hàng không tồn tại." });
      }
      customerName = customer.name;
      customerPhone = customer.phone || customerPhone;
      customerEmail = customer.email || customerEmail;
    }

    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: {
        userId,
        branchId,
        trainerId,
        serviceId,
        customerName,
        customerPhone,
        customerEmail,
        startTime,
        endTime,
        status,
        customerMessage: normalizeEmpty(req.body?.customerMessage) as string | null,
        priceSnapshot: service.price,
        serviceNameSnapshot: service.name,
        serviceDurationSnapshot: service.durationMinutes,
      },
      include: { branch: true, service: true, trainer: true, user: true },
    });

    return res.json({ success: true, booking });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể cập nhật lịch tập." });
  }
});

app.put("/api/admin/bookings/:id/status", requireAdmin, async (req: any, res: any) => {
  try {
    const allowed = ["PENDING", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"];
    const status = String(req.body?.status || "").toUpperCase();
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Trạng thái lịch đặt không hợp lệ." });
    }

    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status },
    include: { branch: true, service: true, trainer: true, user: true },
    });
    return res.json({ success: true, booking });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || "Không thể cập nhật trạng thái lịch." });
  }
});

async function ensureBranchMapUrlColumn() {
  const columns = await prisma.$queryRaw<Array<{ column_name: string }>>`
    SELECT COLUMN_NAME as column_name
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'Branch'
      AND COLUMN_NAME = 'mapUrl'
  `;

  if (columns.length === 0) {
    await prisma.$executeRawUnsafe("ALTER TABLE `Branch` ADD COLUMN `mapUrl` VARCHAR(2048) NULL");
    console.log("Added Branch.mapUrl column.");
  }
}

async function startServer() {
  try {
    await ensureBranchMapUrlColumn();
  } catch (err) {
    console.error("Failed to verify database schema on startup:", err);
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    // Vite Dev Server Instance
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Assets Build path serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: any, res: any) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[OK] Server running on http://localhost:${PORT}`);
  });
}

startServer();
