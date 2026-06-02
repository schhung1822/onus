import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Dumbbell, AlertOctagon, HelpCircle } from "lucide-react";
import { Branch, Service, ServiceCategory, Trainer, TimeSlot, UserSession } from "../types";
import BookingStepService from "./BookingStepService";
import BookingStepTrainer from "./BookingStepTrainer";
import BookingStepDateTime from "./BookingStepDateTime";
import BookingStepCustomerInfo from "./BookingStepCustomerInfo";

interface BookingFlowProps {
  user: UserSession | null;
  authToken: string | null;
  navigate: (path: string) => void;
  initialServiceId?: string | null;
  initialTrainerId?: string | null;
}

export default function BookingFlow({
  user,
  authToken,
  navigate,
  initialServiceId,
  initialTrainerId,
}: BookingFlowProps) {
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState("");
  
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [loadingTrainers, setLoadingTrainers] = useState(false);

  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [selectedDateStr, setSelectedDateStr] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  // Guest inputs
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerMessage, setCustomerMessage] = useState("");

  // Submission controls
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  // Fetch categories & services on mount
  useEffect(() => {
    const fetchServices = async () => {
      setLoadingServices(true);
      try {
        const res = await fetch("/api/services");
        const data = await res.json();
        if (res.ok && Array.isArray(data)) {
          setCategories(data);
          setActiveCategoryId(data[0]?.id || "");

          // Handle if pre-selected service is passed
          if (initialServiceId) {
            // Locate the service and select it
            for (const cat of data) {
              const located = cat.services.find((s: Service) => s.id === initialServiceId);
              if (located) {
                setSelectedService(located);
                setActiveCategoryId(cat.id);
                setStep(2); // Jump to step 2 instantly!
                break;
              }
            }
          }
        } else {
          setCategories([]);
          setActiveCategoryId("");
        }
      } catch (err) {
        console.error("Error fetching services:", err);
        setCategories([]);
        setActiveCategoryId("");
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, [initialServiceId]);

  useEffect(() => {
    fetch("/api/branches")
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) {
          throw new Error("Invalid branches response");
        }
        setBranches(data);
        setSelectedBranch((prev) => prev || data[0]);
      })
      .catch((err) => {
        console.error("Error fetching branches:", err);
        setBranches([]);
        setSelectedBranch(null);
      });
  }, []);

  // Fetch trainers for the selected service
  useEffect(() => {
    if (!selectedService || !selectedBranch) {
      setTrainers([]);
      return;
    }

    const fetchTrainers = async () => {
      setLoadingTrainers(true);
      try {
        const res = await fetch(`/api/trainers?serviceId=${selectedService.id}&branchId=${selectedBranch.id}`);
        const data = await res.json();
        if (res.ok && Array.isArray(data)) {
          setTrainers(data);

          // Handle if pre-selected trainer is passed
          if (initialTrainerId) {
            const locatedPt = data.find((t: Trainer) => t.id === initialTrainerId);
            if (locatedPt) {
              setSelectedTrainer(locatedPt);
              setStep(3); // Jump to step 3 instantly!
            }
          }
        } else {
          setTrainers([]);
        }
      } catch (err) {
        console.error("Error fetching trainers:", err);
        setTrainers([]);
      } finally {
        setLoadingTrainers(false);
      }
    };
    fetchTrainers();
  }, [selectedService, selectedBranch, initialTrainerId]);

  // Stepper state checks
  const handleNext = () => {
    setSubmitError(null);
    if (step === 1 && !selectedService) {
      setSubmitError("Vui lÃ²ng lá»±a chá»n 1 dá»‹ch vá»¥ táº­p luyá»‡n trÆ°á»›c khi tiáº¿p tá»¥c.");
      return;
    }
    if (step === 2 && !selectedBranch) {
      setSubmitError("Vui lòng chọn chi nhánh.");
      return;
    }
    if (step === 2 && !selectedTrainer) {
      setSubmitError("Vui lÃ²ng lá»±a chá»n 1 huáº¥n luyá»‡n viÃªn.");
      return;
    }
    if (step === 3 && !selectedSlot) {
      setSubmitError("Vui lÃ²ng chá»n 1 khung giá» táº­p trá»‘ng trÃªn báº£ng lá»‹ch.");
      return;
    }

    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setSubmitError(null);
    setStep((prev) => prev - 1);
  };

  // Submit the booking to backend
  const handleConfirmBooking = async () => {
    if (!selectedService || !selectedBranch || !selectedTrainer || !selectedSlot) {
      setSubmitError("Thiáº¿u thÃ´ng tin Ä‘áº·t lá»‹ch.");
      return;
    }

    // Guest validation checks
    if (!user) {
      if (customerName.trim().length < 2) {
        setSubmitError("Vui lÃ²ng Ä‘iá»n há» vÃ  tÃªn cá»§a quÃ½ khÃ¡ch (tá»‘i thiá»ƒu 2 kÃ½ tá»±).");
        return;
      }
      if (!customerPhone || !/^(0|\+84)(\d{9,10})$/.test(customerPhone)) {
        setSubmitError("Vui lÃ²ng nháº­p sá»‘ Ä‘iá»‡n thoáº¡i Viá»‡t Nam há»£p lá»‡ (9 - 10 chá»¯ sá»‘).");
        return;
      }
      if (!customerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
        setSubmitError("Vui lÃ²ng nháº­p hÃ²m thÆ° Email há»£p lá»‡.");
        return;
      }
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const payload = {
      branchId: selectedBranch.id,
      serviceId: selectedService.id,
      trainerId: selectedTrainer.id,
      startTime: selectedSlot.startTime,
      endTime: selectedSlot.endTime,
      customerName: user ? undefined : customerName.trim(),
      customerPhone: user ? undefined : customerPhone.trim(),
      customerEmail: user ? undefined : customerEmail.trim(),
      customerMessage: customerMessage.trim() || undefined,
    };

    try {
      const headers: any = {
        "Content-Type": "application/json",
      };
      if (authToken) {
        headers["Authorization"] = `Bearer ${authToken}`;
      }

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Ráº¥t tiáº¿c, khÃ´ng khá»Ÿi táº¡o Ä‘Æ°á»£c lá»‹ch háº¹n.");
      }

      setBookingSuccess({
        id: data.bookingId,
        message: data.message,
      });
    } catch (err: any) {
      setSubmitError(err.message || "Káº¿t ná»‘i mÃ¡y chá»§ bá»‹ lá»—i. Vui lÃ²ng kiá»ƒm tra láº¡i máº¡ng.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Stepper labels list
  const stepsList = [
    { num: 1, title: "Dịch vụ" },
    { num: 2, title: "Thiết kế HLV" },
    { num: 3, title: "Ngày & Giờ" },
    { num: 4, title: "Xác nhận gửi" },
  ];

  // Success summary display
  if (bookingSuccess) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-2xl max-w-2xl mx-auto text-center space-y-6">
        <div className="mx-auto h-16 w-16 bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center">
          <CheckCircle2 className="h-10 w-10 animate-bounce" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Đặt Lịch Thành Công!</h2>
          <p className="text-emerald-400 text-sm font-semibold">{bookingSuccess.message}</p>
          <p className="text-zinc-400 text-xs px-2.5 max-w-md mx-auto leading-relaxed">
            Mã lịch tập của bạn: <strong className="font-mono text-zinc-100">{bookingSuccess.id}</strong>. 
            Elite Style Gym sẽ liên hệ với bạn qua điện thoại hoặc email đã đăng ký để xác nhận lịch tập sớm.
          </p>
        </div>

        {/* Action recommendations block */}
        <div className="pt-4 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
          {user ? (
            <button
              onClick={() => navigate("/my-bookings")}
              className="py-3 px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Xem danh sách lịch đặt
            </button>
          ) : (
            <div className="bg-orange-500/5 border border-orange-500/10 p-3 rounded-xl col-span-2 text-xs text-zinc-400 space-y-2 leading-relaxed">
              <p>đăng ký tài khoản ngay bằng số điện thoại để đồng bộ và theo dõi trạng thái lịch tập tiện lợi!</p>
              <button
                onClick={() => navigate("/register")}
                className="inline-block py-1.5 px-3 bg-orange-500 text-black font-bold rounded-lg hover:bg-orange-400 transition-all text-[11px]"
              >
                Tạo tài khoản học viên
              </button>
            </div>
          )}

          <button
            onClick={() => {
              // Reset booking state to allow making another reservation
              setBookingSuccess(null);
              setSelectedService(null);
              setSelectedTrainer(null);
              setSelectedSlot(null);
              setStep(1);
            }}
            className="col-span-1 py-3 px-4 bg-orange-500 hover:bg-orange-400 text-black font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md"
          >
            Đặt buổi tập mới
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-100/5 border border-zinc-800/80 rounded-3xl p-6 sm:p-8 max-w-7xl mx-auto shadow-2xl">
      {/* Dynamic Visual Stepper Header */}
      <div className="flex items-center justify-between gap-2 max-w-xl mx-auto mb-10 overflow-x-auto pb-4 scrollbar-none">
        {stepsList.map((item, index) => (
          <div key={item.num} className="flex items-center gap-2 shrink-0">
            <div
              className={`h-8 w-8 rounded-full flex items-center justify-center font-sans font-extrabold text-xs transition-all ${
                step === item.num
                  ? "bg-orange-500 text-black scale-105 shadow-md shadow-orange-500/15"
                  : step > item.num
                  ? "bg-zinc-800 text-orange-400 border border-orange-500/20"
                  : "bg-zinc-900 border border-zinc-800 text-zinc-500"
              }`}
            >
              {item.num}
            </div>
            <span
              className={`text-xs font-semibold whitespace-nowrap ${
                step === item.num ? "text-white font-bold" : "text-zinc-550"
              }`}
            >
              {item.title}
            </span>
            {index < stepsList.length - 1 && (
              <ChevronRight className="h-3.5 w-3.5 text-zinc-705 hidden sm:inline" />
            )}
          </div>
        ))}
      </div>

      {/* Errors indicator banner */}
      {submitError && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs flex items-start gap-2.5 mb-6">
          <AlertOctagon className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Steper active content mount */}
      <div className="mb-10 min-h-[220px]">
        {step === 1 && (
          <BookingStepService
            categories={categories}
            activeCategoryId={activeCategoryId}
            onSelectCategory={setActiveCategoryId}
            selectedService={selectedService}
            onSelectService={(svc) => {
              setSelectedService(svc);
              setSelectedBranch((prev) => prev || branches[0] || null);
              setSelectedTrainer(null); // Reset downstream dependencies
              setSelectedSlot(null);
              setStep(2); // Auto advanced smoothly
            }}
          />
        )}

        {step === 2 && (
          <BookingStepTrainer
            trainers={trainers}
            branches={branches}
            selectedService={selectedService}
            selectedBranch={selectedBranch}
            selectedTrainer={selectedTrainer}
            onSelectBranch={(branch) => {
              setSelectedBranch(branch);
              setSelectedTrainer(null);
              setSelectedSlot(null);
            }}
            onSelectTrainer={(pt) => {
              setSelectedTrainer(pt);
              setSelectedSlot(null); // Reset slot configuration
              setStep(3); // Auto advanced smoothly
            }}
            loading={loadingTrainers}
          />
        )}

        {step === 3 && (
          <BookingStepDateTime
            selectedService={selectedService}
            selectedTrainer={selectedTrainer}
            selectedSlot={selectedSlot}
            onSelectSlot={(slot) => {
              setSelectedSlot(slot);
              if (slot) {
                setStep(4); // Advance automatically when slot is chosen
              }
            }}
            selectedDateStr={selectedDateStr}
            onSelectDateStr={setSelectedDateStr}
          />
        )}

        {step === 4 && (
          <BookingStepCustomerInfo
            user={user}
            selectedService={selectedService}
            selectedBranch={selectedBranch}
            selectedTrainer={selectedTrainer}
            selectedSlot={selectedSlot}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            customerEmail={customerEmail}
            setCustomerEmail={setCustomerEmail}
            customerMessage={customerMessage}
            setCustomerMessage={setCustomerMessage}
            onNavigateToLogin={() => navigate("/login")}
          />
        )}
      </div>

      {/* Footer controls section */}
      <div className="pt-6 border-t border-zinc-800 flex justify-between items-center gap-4">
        {step > 1 ? (
          <button
            type="button"
            onClick={handleBack}
            className="cursor-pointer inline-flex items-center gap-2 px-5 py-3 border border-zinc-700 hover:bg-zinc-850 hover:text-white rounded-xl text-sm font-semibold text-zinc-300 transition-all duration-150"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay láº¡i
          </button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={handleNext}
            className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 bg-zinc-800/80 hover:bg-zinc-700/80 border border-zinc-700 hover:border-zinc-650 rounded-xl text-sm font-bold text-white transition-all duration-150"
          >
            Tiáº¿p tá»¥c
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleConfirmBooking}
            disabled={isSubmitting}
            className="cursor-pointer inline-flex items-center gap-2 px-8 py-3.5 bg-orange-500 hover:bg-orange-400 text-black rounded-xl text-sm font-extrabold transition-all shadow-lg shadow-orange-500/10 hover:shadow-orange-450/25 active:scale-95 disabled:opacity-50"
            id="submit-booking-flow-btn"
          >
            {isSubmitting ? "Äang gá»­i yÃªu cáº§u..." : "XÃ¡c nháº­n Ä‘áº·t lá»‹ch"}
          </button>
        )}
      </div>
    </div>
  );
}
