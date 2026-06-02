import { FormEvent, useEffect, useMemo, useState } from "react";
import { Mail, Loader2, MapPin, Phone, ShieldCheck, X } from "lucide-react";
import AdminBranchesTab from "./admin/AdminBranchesTab";
import AdminBookingsTab from "./admin/AdminBookingsTab";
import AdminCustomersTab from "./admin/AdminCustomersTab";
import AdminOverviewTab from "./admin/AdminOverviewTab";
import AdminSchedulePanel from "./admin/AdminSchedulePanel";
import AdminScheduleTab from "./admin/AdminScheduleTab";
import AdminServicesTab from "./admin/AdminServicesTab";
import AdminTrainerWorkScheduleTab from "./admin/AdminTrainerWorkScheduleTab";
import AdminTrainersTab from "./admin/AdminTrainersTab";
import { Booking, Branch, ServiceCategory, Trainer, UserSession } from "../types";
import { formatCurrency } from "../lib/format";

export type AdminTab = "overview" | "branches" | "services" | "trainers" | "workSchedule" | "schedule" | "bookings" | "users";

interface AdminDashboardProps {
  authToken: string | null;
  user: UserSession | null;
  navigate: (path: string) => void;
  activeTab: AdminTab;
  currentPath: string;
}

const adminTabs: { id: AdminTab; label: string }[] = [
  { id: "overview", label: "Tổng quan" },
  { id: "branches", label: "Chi nhánh" },
  { id: "services", label: "Dịch vụ" },
  { id: "trainers", label: "HLV" },
  { id: "workSchedule", label: "Lịch làm việc" },
  { id: "schedule", label: "Lịch tập" },
  { id: "bookings", label: "Đặt lịch" },
  { id: "users", label: "Tài khoản" },
];

const dayLabels = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

const emptySummary = {
  users: 0,
  customers: 0,
  admins: 0,
  pts: 0,
  sales: 0,
  services: 0,
  branches: 0,
  trainers: 0,
  bookings: 0,
  pendingBookings: 0,
};

const emptyService = {
  categoryId: "",
  name: "",
  slug: "",
  description: "",
  durationMinutes: 60,
  price: 0,
};

const emptyTrainer = {
  name: "",
  branchId: "",
  slug: "",
  avatarUrl: "",
  bio: "",
  specialties: "",
  experienceYears: 0,
  pricePerSession: 0,
  gender: "Male",
  serviceIds: [] as string[],
};

const toDatetimeLocalValue = (value: Date | string) => {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

const getDefaultScheduleStart = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(9, 0, 0, 0);
  return toDatetimeLocalValue(date);
};

export default function AdminDashboard({ authToken, user, navigate, activeTab, currentPath }: AdminDashboardProps) {
  const userRole = String(user?.role || "").toUpperCase();
  const isStaff = ["ADMIN", "PT", "SALE"].includes(userRole);
  const canManage = userRole === "ADMIN";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [summary, setSummary] = useState<any>(() => emptySummary);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [trainers, setTrainers] = useState<any[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  const [branchForm, setBranchForm] = useState({ name: "", code: "", address: "", city: "", mapUrl: "" });
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState(emptyService);
  const [categoryForm, setCategoryForm] = useState({ name: "", slug: "", description: "", sortOrder: 0 });
  const [trainerForm, setTrainerForm] = useState(emptyTrainer);
  const [trainerAvatarFile, setTrainerAvatarFile] = useState<File | null>(null);
  const [trainerAvatarPreview, setTrainerAvatarPreview] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerPanelOpen, setCustomerPanelOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
  const [customerForm, setCustomerForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "SALE",
  });
  const [schedulePanelOpen, setSchedulePanelOpen] = useState(false);
  const [editingTrainingSchedule, setEditingTrainingSchedule] = useState<any | null>(null);
  const [trainingScheduleForm, setTrainingScheduleForm] = useState({
    userId: "",
    serviceId: "",
    trainerId: "",
    startTime: getDefaultScheduleStart(),
    status: "APPROVED",
    customerMessage: "",
  });

  const services = useMemo(
    () => (Array.isArray(categories) ? categories.flatMap((cat) => cat.services || []) : []),
    [categories]
  );
  const trainerRouteMatch = currentPath.match(/^\/admin\/trainers\/([^/]+)$/);
  const trainerRouteId = trainerRouteMatch ? decodeURIComponent(trainerRouteMatch[1]) : null;
  const isTrainerFormRoute = activeTab === "trainers" && Boolean(trainerRouteId);
  const isCreatingTrainer = trainerRouteId === "new";
  const editingTrainer = useMemo(
    () => (!trainerRouteId || isCreatingTrainer ? null : trainers.find((item) => item.id === trainerRouteId) || null),
    [trainerRouteId, isCreatingTrainer, trainers]
  );
  const bookingStats = useMemo(
    () => ({
      pending: bookings.filter((booking) => booking.status === "PENDING").length,
      approved: bookings.filter((booking) => booking.status === "APPROVED").length,
      completed: bookings.filter((booking) => booking.status === "COMPLETED").length,
      rejected: bookings.filter((booking) => booking.status === "REJECTED").length,
      revenue: bookings
        .filter((booking) => ["APPROVED", "COMPLETED"].includes(booking.status))
        .reduce((total, booking) => total + Number(booking.priceSnapshot || 0), 0),
    }),
    [bookings]
  );
  const upcomingBookings = useMemo(
    () =>
      bookings
        .filter((booking) => ["PENDING", "APPROVED"].includes(booking.status))
        .slice(0, 5),
    [bookings]
  );
  const customerRows = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    return users
      .filter((item) => String(item.role || "").toUpperCase() === "CUSTOMER")
      .map((item) => {
        const userBookings = Array.isArray(item.bookings)
          ? item.bookings
          : bookings.filter((booking) => booking.userId === item.id);
        const totalSpent = userBookings
          .filter((booking: any) => ["APPROVED", "COMPLETED"].includes(booking.status))
          .reduce((sum: number, booking: any) => sum + Number(booking.priceSnapshot || 0), 0);
        const lastBooking = [...userBookings].sort(
          (a: any, b: any) => new Date(b.startTime || b.createdAt || 0).getTime() - new Date(a.startTime || a.createdAt || 0).getTime()
        )[0];
        return {
          ...item,
          status: item.status || "ACTIVE",
          gender: item.gender || "â€”",
          address: item.address || item.defaultAddress || "â€”",
          emailVerified: Boolean(item.emailVerified),
          lastLoginAt: item.lastLoginAt || item.updatedAt || item.createdAt,
          orderCount: userBookings.length,
          totalSpent,
          lastBookingAt: lastBooking?.startTime || lastBooking?.createdAt || null,
        };
      })
      .filter((item) => {
        if (!query) return true;
        return [item.name, item.email, item.phone, item.address]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      });
  }, [users, bookings, customerSearch]);

  const accountRows = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    return users
      .map((item) => {
        const userBookings = Array.isArray(item.bookings)
          ? item.bookings
          : bookings.filter((booking) => booking.userId === item.id);
        const totalSpent = userBookings
          .filter((booking: any) => ["APPROVED", "COMPLETED"].includes(booking.status))
          .reduce((sum: number, booking: any) => sum + Number(booking.priceSnapshot || 0), 0);
        const lastBooking = [...userBookings].sort(
          (a: any, b: any) => new Date(b.startTime || b.createdAt || 0).getTime() - new Date(a.startTime || a.createdAt || 0).getTime()
        )[0];
        return {
          ...item,
          role: String(item.role || "CUSTOMER").toUpperCase(),
          status: item.status || "ACTIVE",
          gender: item.gender || "—",
          address: item.address || item.defaultAddress || "—",
          emailVerified: Boolean(item.emailVerified),
          lastLoginAt: item.lastLoginAt || item.updatedAt || item.createdAt,
          orderCount: userBookings.length,
          totalSpent,
          lastBookingAt: lastBooking?.startTime || lastBooking?.createdAt || null,
        };
      })
      .filter((item) => {
        if (!query) return true;
        return [item.name, item.email, item.phone, item.role, item.address]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));
      });
  }, [users, bookings, customerSearch]);

  const trainerSupportedServices = useMemo(() => {
    const trainer = trainers.find((item) => item.id === trainingScheduleForm.trainerId);
    const supportedIds = Array.isArray(trainer?.trainerServices)
      ? trainer.trainerServices.map((item: any) => item.serviceId || item.service?.id).filter(Boolean)
      : [];
    const supported = supportedIds.length > 0 ? services.filter((service) => supportedIds.includes(service.id)) : services;
    return supported.length > 0 ? supported : services;
  }, [trainers, services, trainingScheduleForm.trainerId]);

  const trainingScheduleRows = useMemo(
    () =>
      [...bookings]
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
        .map((booking) => {
          const customer = customerRows.find((item) => item.id === booking.userId) || (booking as any).user;
          return {
            ...booking,
            customer,
            courseName: booking.serviceNameSnapshot || booking.service?.name || "Chưa rõ dịch vụ",
            trainerName: booking.trainer?.name || trainers.find((trainer) => trainer.id === booking.trainerId)?.name || "Chưa rõ HLV",
            customerDisplayName: customer?.name || booking.customerName,
            customerDisplayPhone: customer?.phone || booking.customerPhone,
            durationMinutes: booking.serviceDurationSnapshot || booking.service?.durationMinutes || 0,
          };
        }),
    [bookings, customerRows, trainers]
  );


  const adminFetch = async (url: string, options: RequestInit = {}) => {
    if (!authToken) throw new Error("Thiếu token đăng nhập admin.");
    const method = String(options.method || "GET").toUpperCase();
    if (method !== "GET" && !canManage) {
      throw new Error("Tài khoản này chỉ có quyền xem, không thể thao tác.");
    }
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
        ...(options.headers || {}),
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || "Thao tác quản trị thất bại.");
    }
    return data;
  };

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Không thể đọc file ảnh."));
      reader.readAsDataURL(file);
    });

  const uploadTrainerAvatar = async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    const data = await adminFetch("/api/admin/trainers/avatar", {
      method: "POST",
      body: JSON.stringify({ dataUrl, fileName: file.name }),
    });
    return data.avatarUrl as string;
  };

  const loadAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryData, branchData, categoryData, trainerData, bookingData, userData] = await Promise.all([
        adminFetch("/api/admin/summary"),
        adminFetch("/api/admin/branches"),
        adminFetch("/api/admin/categories"),
        adminFetch("/api/admin/trainers"),
        adminFetch("/api/admin/bookings"),
        adminFetch("/api/admin/users"),
      ]);
      const normalizedBranches = Array.isArray(branchData) ? branchData : [];
      const normalizedCategories = Array.isArray(categoryData) ? categoryData : [];
      const normalizedTrainers = Array.isArray(trainerData) ? trainerData : [];
      const normalizedBookings = Array.isArray(bookingData) ? bookingData : [];
      const normalizedUsers = Array.isArray(userData) ? userData : [];
      const displayUsers = normalizedUsers;

      setSummary(summaryData && typeof summaryData === "object" ? summaryData : emptySummary);
      setBranches(normalizedBranches);
      setCategories(normalizedCategories);
      setTrainers(normalizedTrainers);
      setBookings(normalizedBookings);
      setUsers(displayUsers);

      if (!serviceForm.categoryId && normalizedCategories[0]?.id) {
        setServiceForm((prev) => ({ ...prev, categoryId: normalizedCategories[0].id }));
      }
    } catch (err: any) {
      setSummary(emptySummary);
      setBranches([]);
      setCategories([]);
      setTrainers([]);
      setBookings([]);
      setUsers([]);
      setError(err.message || "KhÃ´ng thá»ƒ táº£i dá»¯ liá»‡u admin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || !isStaff) return;
    loadAdminData();
  }, [user?.id, authToken, isStaff]);

  useEffect(() => {
    if (!isTrainerFormRoute) return;

    setTrainerAvatarFile(null);
    if (isCreatingTrainer) {
      setTrainerForm(emptyTrainer);
      setTrainerAvatarFile(null);
      setTrainerAvatarPreview("");
      return;
    }

    if (editingTrainer) {
      setTrainerForm({
        name: editingTrainer.name || "",
        branchId: editingTrainer.branchId || "",
        slug: editingTrainer.slug || "",
        avatarUrl: editingTrainer.avatarUrl || "",
        bio: editingTrainer.bio || "",
        specialties: editingTrainer.specialties || "",
        experienceYears: Number(editingTrainer.experienceYears || 0),
        pricePerSession: Number(editingTrainer.pricePerSession || 0),
        gender: editingTrainer.gender || "Male",
        serviceIds: Array.isArray(editingTrainer.trainerServices)
          ? editingTrainer.trainerServices.map((item: any) => item.serviceId || item.service?.id).filter(Boolean)
          : [],
      });
      setTrainerAvatarPreview(editingTrainer.avatarUrl || "");
    }
  }, [isTrainerFormRoute, isCreatingTrainer, editingTrainer?.id]);

  if (!user || !isStaff) {
    return (
      <div className="max-w-xl mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
        <ShieldCheck className="h-10 w-10 text-orange-400 mx-auto" />
        <h1 className="text-xl font-extrabold text-white">Khu vực quản trị</h1>
        <p className="text-sm text-zinc-400">Bạn cần đăng nhập bằng tài khoản admin để truy cập trang này.</p>
        <button
          onClick={() => navigate("/login")}
          className="px-5 py-2.5 rounded-xl bg-orange-500 text-black text-sm font-bold"
        >
          ÄÄƒng nháº­p admin
        </button>
      </div>
    );
  }

  const submitCategory = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await adminFetch("/api/admin/categories", {
        method: "POST",
        body: JSON.stringify(categoryForm),
      });
      setCategoryForm({ name: "", slug: "", description: "", sortOrder: 0 });
      setMessage("ÄÃ£ táº¡o danh má»¥c dá»‹ch vá»¥.");
      await loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const submitBranch = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await adminFetch(editingBranchId ? `/api/admin/branches/${editingBranchId}` : "/api/admin/branches", {
        method: editingBranchId ? "PUT" : "POST",
        body: JSON.stringify(branchForm),
      });
      setBranchForm({ name: "", code: "", address: "", city: "", mapUrl: "" });
      setEditingBranchId(null);
      setMessage(editingBranchId ? "Đã cập nhật chi nhánh." : "Đã tạo chi nhánh.");
      await loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const startEditBranch = (branch: any) => {
    setEditingBranchId(branch.id);
    setBranchForm({
      name: branch.name || "",
      code: branch.code || "",
      address: branch.address || "",
      city: branch.city || "",
      mapUrl: branch.mapUrl || "",
    });
    setError(null);
    setMessage(null);
  };

  const cancelEditBranch = () => {
    setEditingBranchId(null);
    setBranchForm({ name: "", code: "", address: "", city: "", mapUrl: "" });
  };

  const deleteBranch = async (branch: any) => {
    const trainerCount = branch.trainers?.length || 0;
    const bookingCount = branch.bookings?.length || 0;
    const detail =
      trainerCount || bookingCount
        ? ` Chi nhánh này đang có ${trainerCount} PT và ${bookingCount} lịch đặt, dữ liệu liên quan sẽ được bỏ gán chi nhánh.`
        : "";
    if (!window.confirm(`Xóa chi nhánh "${branch.name}"?${detail}`)) return;

    setError(null);
    setMessage(null);
    try {
      await adminFetch(`/api/admin/branches/${branch.id}`, { method: "DELETE" });
      if (editingBranchId === branch.id) {
        cancelEditBranch();
      }
      setMessage("Đã xóa chi nhánh.");
      await loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const submitService = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await adminFetch("/api/admin/services", {
        method: "POST",
        body: JSON.stringify(serviceForm),
      });
      setServiceForm({ ...emptyService, categoryId: serviceForm.categoryId });
      setMessage("ÄÃ£ táº¡o dá»‹ch vá»¥.");
      await loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const submitTrainer = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const avatarUrl = trainerAvatarFile ? await uploadTrainerAvatar(trainerAvatarFile) : trainerForm.avatarUrl;
      const payload = { ...trainerForm, avatarUrl };

      if (editingTrainer) {
        await adminFetch(`/api/admin/trainers/${editingTrainer.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setMessage("ÄÃ£ cáº­p nháº­t HLV.");
      } else {
        await adminFetch("/api/admin/trainers", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMessage("ÄÃ£ táº¡o HLV.");
      }
      setTrainerForm(emptyTrainer);
      setTrainerAvatarFile(null);
      setTrainerAvatarPreview("");
      await loadAdminData();
      setMessage(editingTrainer ? "Đã cập nhật HLV." : "Đã tạo HLV.");
      navigate("/admin/trainers");
    } catch (err: any) {
      setError(err.message);
    }
  };


  const getInitialTrainingScheduleForm = (booking?: any) => {
    const firstTrainerId = booking?.trainerId || trainers[0]?.id || "";
    const trainer = trainers.find((item) => item.id === firstTrainerId);
    const trainerServiceIds = Array.isArray(trainer?.trainerServices)
      ? trainer.trainerServices.map((item: any) => item.serviceId || item.service?.id).filter(Boolean)
      : [];
    const firstSupportedService =
      booking?.serviceId ||
      services.find((service) => trainerServiceIds.includes(service.id))?.id ||
      services[0]?.id ||
      "";

    return {
      userId: booking?.userId || customerRows[0]?.id || "",
      serviceId: firstSupportedService,
      trainerId: firstTrainerId,
      startTime: booking?.startTime ? toDatetimeLocalValue(booking.startTime) : getDefaultScheduleStart(),
      status: booking?.status || "APPROVED",
      customerMessage: booking?.customerMessage || "",
    };
  };

  const openCreateTrainingSchedulePanel = () => {
    if (!canManage) return;
    setEditingTrainingSchedule(null);
    setTrainingScheduleForm(getInitialTrainingScheduleForm());
    setSchedulePanelOpen(true);
  };

  const openEditTrainingSchedulePanel = (booking: any) => {
    if (!canManage) return;
    setEditingTrainingSchedule(booking);
    setTrainingScheduleForm(getInitialTrainingScheduleForm(booking));
    setSchedulePanelOpen(true);
  };

  const submitTrainingSchedule = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const customer = customerRows.find((item) => item.id === trainingScheduleForm.userId);
      const service = services.find((item) => item.id === trainingScheduleForm.serviceId);
      const trainer = trainers.find((item) => item.id === trainingScheduleForm.trainerId);
      if (!customer) throw new Error("Vui lòng chọn khách hàng.");
      if (!service) throw new Error("Vui lòng chọn dịch vụ.");
      if (!trainer) throw new Error("Vui lòng chọn HLV.");
      if (!trainer.branchId) throw new Error("HLV này chưa được gán chi nhánh.");

      const startTime = new Date(trainingScheduleForm.startTime);
      if (Number.isNaN(startTime.getTime())) throw new Error("Thời gian tập không hợp lệ.");
      const endTime = new Date(startTime.getTime() + Number(service.durationMinutes || 60) * 60 * 1000);
      const payload = {
        userId: customer.id,
        branchId: trainer.branchId,
        serviceId: service.id,
        trainerId: trainer.id,
        customerName: customer.name,
        customerPhone: customer.phone || "",
        customerEmail: customer.email || "",
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        status: trainingScheduleForm.status,
        customerMessage: trainingScheduleForm.customerMessage,
      };

      if (editingTrainingSchedule) {
        await adminFetch(`/api/admin/bookings/${editingTrainingSchedule.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setMessage("ÄÃ£ cáº­p nháº­t lá»‹ch táº­p.");
      } else {
        await adminFetch("/api/admin/bookings", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMessage("ÄÃ£ thÃªm lá»‹ch táº­p.");
      }

      setSchedulePanelOpen(false);
      setEditingTrainingSchedule(null);
      await loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };


  const openCreateCustomerPanel = () => {
    if (!canManage) return;
    setEditingCustomer(null);
    setCustomerForm({ name: "", email: "", phone: "", password: "", role: "SALE" });
    setCustomerPanelOpen(true);
  };

  const openEditCustomerPanel = (customer: any) => {
    if (!canManage) return;
    setEditingCustomer(customer);
    setCustomerForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      password: "",
      role: String(customer.role || "CUSTOMER").toUpperCase(),
    });
    setCustomerPanelOpen(true);
  };

  const submitCustomer = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const payload = {
        ...customerForm,
      };
      if (editingCustomer) {
        await adminFetch(`/api/admin/users/${editingCustomer.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setMessage("ÄÃ£ cáº­p nháº­t khÃ¡ch hÃ ng.");
      } else {
        await adminFetch("/api/admin/users", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setMessage("ÄÃ£ thÃªm khÃ¡ch hÃ ng.");
      }
      setCustomerPanelOpen(false);
      setEditingCustomer(null);
      setCustomerForm({ name: "", email: "", phone: "", password: "", role: "SALE" });
      await loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const updateBookingStatus = async (bookingId: string, status: string) => {
    setError(null);
    setMessage(null);
    try {
      await adminFetch(`/api/admin/bookings/${bookingId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      setMessage("Đã cập nhật trạng thái lịch đặt.");
      await loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const toggleService = async (id: string, isActive: boolean) => {
    await adminFetch(`/api/admin/services/${id}`, {
      method: "PUT",
      body: JSON.stringify({ isActive: !isActive }),
    });
    await loadAdminData();
  };

  const toggleBranch = async (id: string, isActive: boolean) => {
    await adminFetch(`/api/admin/branches/${id}`, {
      method: "PUT",
      body: JSON.stringify({ isActive: !isActive }),
    });
    await loadAdminData();
  };

  const toggleTrainer = async (id: string, isActive: boolean) => {
    await adminFetch(`/api/admin/trainers/${id}`, {
      method: "PUT",
      body: JSON.stringify({ isActive: !isActive }),
    });
    await loadAdminData();
  };

  const deleteAvailability = async (id: string) => {
    await adminFetch(`/api/admin/availabilities/${id}`, { method: "DELETE" });
    await loadAdminData();
  };

  const saveTrainerWorkSchedule = async (
    trainerId: string,
    payload: {
      year: number;
      month: number;
      workingDates: string[];
      startTime: string;
      endTime: string;
      slotDurationMinutes: number;
    }
  ) => {
    setError(null);
    setMessage(null);
    try {
      await adminFetch(`/api/admin/trainers/${trainerId}/work-schedule`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setMessage("Đã cập nhật lịch làm việc của PT.");
      await loadAdminData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 border-b border-zinc-900 pb-5">
        <div>
          <p className="text-xs uppercase tracking-widest text-orange-400 font-bold">Admin Panel</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Quản trị ONUS Private Fitness</h1>
          <p className="text-sm text-zinc-500 mt-1">Quản lý dịch vụ, HLV, lịch tập, đặt lịch và tài khoản truy cập.</p>
        </div>
        <button
          onClick={loadAdminData}
          className="px-4 py-2.5 rounded-xl border border-zinc-700 text-sm text-zinc-200 hover:bg-zinc-850"
        >
          Làm mới dữ liệu
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {adminTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() =>
              navigate(
                tab.id === "overview"
                  ? "/admin"
                  : tab.id === "users"
                    ? "/admin/accounts"
                    : tab.id === "workSchedule"
                      ? "/admin/work-schedules"
                      : tab.id === "branches"
                        ? "/admin/branches"
                      : `/admin/${tab.id}`
              )
            }
            className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap border ${
              activeTab === tab.id
                ? "bg-orange-500 text-black border-orange-500"
                : "bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-600"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {!canManage && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          Tài khoản {userRole === "PT" ? "PT" : "Sale"} chỉ có quyền xem dữ liệu quản trị. Chỉ Admin mới có quyền thêm, sửa, xóa hoặc cập nhật trạng thái.
        </div>
      )}

      {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">{error}</div>}
      {message && <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">{message}</div>}
      {loading && (
        <div className="flex items-center gap-2 text-zinc-400 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-orange-400" />
          Đang tải dữ liệu quản trị...
        </div>
      )}

      {activeTab === "overview" && (
        <AdminOverviewTab
          summary={summary}
          bookingStats={bookingStats}
          upcomingBookings={upcomingBookings}
          navigate={navigate}
        />
      )}

      {activeTab === "branches" && (
        <AdminBranchesTab
          branches={branches}
          branchForm={branchForm}
          editingBranchId={editingBranchId}
          onBranchFormChange={setBranchForm}
          onSubmitBranch={submitBranch}
          onEditBranch={startEditBranch}
          onCancelEditBranch={cancelEditBranch}
          onDeleteBranch={deleteBranch}
          onToggleBranch={toggleBranch}
          canManage={canManage}
        />
      )}

      {activeTab === "services" && (
        <AdminServicesTab
          categories={categories}
          services={services}
          serviceForm={serviceForm}
          categoryForm={categoryForm}
          onServiceFormChange={setServiceForm}
          onCategoryFormChange={setCategoryForm}
          onSubmitService={submitService}
          onSubmitCategory={submitCategory}
          onToggleService={toggleService}
          canManage={canManage}
        />
      )}

      {activeTab === "trainers" && (
        <AdminTrainersTab
          trainers={trainers}
          branches={branches}
          services={services}
          trainerForm={trainerForm}
          trainerAvatarFile={trainerAvatarFile}
          trainerAvatarPreview={trainerAvatarPreview}
          isTrainerFormRoute={isTrainerFormRoute}
          isCreatingTrainer={isCreatingTrainer}
          editingTrainer={editingTrainer}
          navigate={navigate}
          onSubmitTrainer={submitTrainer}
          onTrainerFormChange={setTrainerForm}
          onAvatarFileChange={setTrainerAvatarFile}
          onAvatarPreviewChange={setTrainerAvatarPreview}
          onToggleTrainer={toggleTrainer}
          canManage={canManage}
        />
      )}
      {activeTab === "workSchedule" && (
        <AdminTrainerWorkScheduleTab
          trainers={trainers}
          onSave={saveTrainerWorkSchedule}
          canManage={canManage}
        />
      )}
      {activeTab === "schedule" && (
        <AdminScheduleTab
          rows={trainingScheduleRows}
          trainers={trainers}
          dayLabels={dayLabels}
          onCreate={openCreateTrainingSchedulePanel}
          onEdit={openEditTrainingSchedulePanel}
          onDeleteAvailability={deleteAvailability}
          canManage={canManage}
        />
      )}

      {activeTab === "bookings" && (
        <AdminBookingsTab
          bookings={bookings}
          onUpdateBookingStatus={updateBookingStatus}
          canManage={canManage}
        />
      )}

      {activeTab === "users" && (
        <AdminCustomersTab
          customerRows={accountRows}
          customerSearch={customerSearch}
          onCustomerSearchChange={setCustomerSearch}
          onCreateCustomer={openCreateCustomerPanel}
          onEditCustomer={openEditCustomerPanel}
          canManage={canManage}
        />
      )}

      <AdminSchedulePanel
        open={schedulePanelOpen}
        editingSchedule={editingTrainingSchedule}
        form={trainingScheduleForm}
        customers={customerRows}
        trainers={trainers}
        services={services}
        supportedServices={trainerSupportedServices}
        onClose={() => setSchedulePanelOpen(false)}
        onSubmit={submitTrainingSchedule}
        onChange={setTrainingScheduleForm}
      />

      {customerPanelOpen && (
        <div className="fixed inset-0 z-[80]">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setCustomerPanelOpen(false)}
          />
          <aside className="absolute right-0 top-0 h-full w-full max-w-[420px] border-l border-zinc-800 bg-zinc-950 shadow-2xl">
            <div className="flex h-full flex-col">
              <div className="flex items-start justify-between gap-4 border-b border-zinc-800 p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                    {editingCustomer ? "Cập nhật tài khoản" : "Thêm tài khoản"}
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-white">
                    {editingCustomer ? editingCustomer.name : "Tài khoản mới"}
                  </h2>
                </div>
                <button
                  onClick={() => setCustomerPanelOpen(false)}
                  className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:bg-zinc-900 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {editingCustomer && (
                <div className="grid grid-cols-2 gap-3 border-b border-zinc-800 p-6">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                    <p className="text-xs text-zinc-500">Đơn hàng</p>
                    <p className="mt-1 text-2xl font-black text-white">{editingCustomer.orderCount}</p>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                    <p className="text-xs text-zinc-500">Chi tiêu</p>
                    <p className="mt-1 text-2xl font-black text-white">{formatCurrency(editingCustomer.totalSpent)}</p>
                  </div>
                  <div className="col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm">
                    <p className="mb-2 font-bold text-white">Thông tin mở rộng</p>
                    <div className="space-y-2 text-zinc-400">
                      <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> {editingCustomer.email || "Chưa có email"}</p>
                      <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> {editingCustomer.phone || "Chưa có số điện thoại"}</p>
                      <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4" /> {editingCustomer.address || "Chưa có địa chỉ mặc định"}</p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={submitCustomer} className="flex flex-1 flex-col">
                <div className="flex-1 space-y-4 overflow-y-auto p-6">
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Họ tên</label>
                    <input
                      className="admin-input"
                      value={customerForm.name}
                      onChange={(event) => setCustomerForm({ ...customerForm, name: event.target.value })}
                      placeholder="TÃªn khÃ¡ch hÃ ng"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Email</label>
                    <input
                      className="admin-input"
                      value={customerForm.email}
                      onChange={(event) => setCustomerForm({ ...customerForm, email: event.target.value })}
                      placeholder="email@example.com"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Äiá»‡n thoáº¡i</label>
                    <input
                      className="admin-input"
                      value={customerForm.phone}
                      onChange={(event) => setCustomerForm({ ...customerForm, phone: event.target.value })}
                      placeholder="09..."
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Vai trò</label>
                    <select
                      className="admin-input"
                      value={customerForm.role}
                      onChange={(event) => setCustomerForm({ ...customerForm, role: event.target.value })}
                    >
                      <option value="ADMIN">Admin</option>
                      <option value="PT">PT</option>
                      <option value="SALE">Sale</option>
                      <option value="CUSTOMER">Khách hàng</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">
                      {editingCustomer ? "Mật khẩu mới" : "Mật khẩu"}
                    </label>
                    <input
                      className="admin-input"
                      type="password"
                      value={customerForm.password}
                      onChange={(event) => setCustomerForm({ ...customerForm, password: event.target.value })}
                      placeholder={editingCustomer ? "Để trống nếu không đổi" : "Tối thiểu 6 ký tự"}
                    />
                  </div>

                  {editingCustomer && (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-xs text-zinc-400">
                      <p>Ngày tạo: {new Date(editingCustomer.createdAt).toLocaleDateString("vi-VN")}</p>
                      <p className="mt-1">Đăng nhập cuối: {new Date(editingCustomer.lastLoginAt).toLocaleDateString("vi-VN")}</p>
                      <p className="mt-1">Xác minh email: {editingCustomer.emailVerified ? "Đã xác minh" : "Chưa xác minh"}</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 border-t border-zinc-800 p-6">
                  <button
                    type="button"
                    onClick={() => setCustomerPanelOpen(false)}
                    className="flex-1 rounded-xl border border-zinc-700 px-4 py-3 text-sm font-bold text-zinc-300 hover:bg-zinc-900"
                  >
                    ÄÃ³ng
                  </button>
                  <button type="submit" className="flex-1 rounded-xl bg-orange-500 px-4 py-3 text-sm font-extrabold text-black hover:bg-orange-400">
                    {editingCustomer ? "Lưu thay đổi" : "Thêm tài khoản"}
                  </button>
                </div>
              </form>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
