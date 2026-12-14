"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { Send, CheckCircle2, MessageCircle, Phone, Loader2 } from "lucide-react";
import { DEFAULT_STORE_INFO, type StoreInfo } from "@/lib/types";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { fieldBorderClass, isValidEmail, isValidVnPhone } from "@/lib/formValidation";

interface BookingFormProps {
  compact?: boolean;
  defaultContext?: string;
  source?: string;
  title?: string;
  subtitle?: string;
  storeInfo?: StoreInfo;
}

export function BookingForm({
  compact = false,
  defaultContext = "",
  source = "Website Fixed",
  title = "Đặt Lịch Sửa Chữa & Nhận Báo Giá",
  subtitle = "Để lại thông tin máy — kỹ thuật viên Fixed sẽ gọi hoặc nhắn Zalo xác nhận trong vòng 15 phút.",
  storeInfo = DEFAULT_STORE_INFO,
}: BookingFormProps) {
  const STORE_INFO = storeInfo;
  const formId = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("Tân Phú");
  const [deviceType, setDeviceType] = useState("Laptop");
  const [timeSlot, setTimeSlot] = useState("Sáng (8h-12h)");
  const [issue, setIssue] = useState(defaultContext);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [ticketCode, setTicketCode] = useState<string | null>(null);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) {
      errs.name = "Vui lòng nhập họ và tên của bạn.";
    } else if (name.trim().length < 2) {
      errs.name = "Họ và tên cần ít nhất 2 ký tự.";
    }

    if (!phone.trim()) {
      errs.phone = "Vui lòng nhập số điện thoại hoặc Zalo để kỹ thuật viên liên hệ.";
    } else if (!isValidVnPhone(phone)) {
      errs.phone = "Số điện thoại chưa đúng định dạng (VD: 0909 450 122).";
    }

    if (!email.trim()) {
      errs.email = "Vui lòng nhập email để nhận thư cảm ơn và phiếu hẹn.";
    } else if (!isValidEmail(email)) {
      errs.email = "Định dạng email chưa đúng (VD: tenban@gmail.com).";
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setError("");
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          phone,
          email,
          address,
          deviceType,
          timeSlot,
          source,
          issue,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể gửi yêu cầu.");
      }
      setTicketCode(data.lead?.code || "LD-FIXED");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Lỗi kết nối máy chủ. Vui lòng gọi 0909 450 122."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (ticketCode) {
    return (
      <div className="border border-card-border bg-card p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <span className="mt-4 inline-block border border-card-border bg-stage px-3 py-1 font-mono text-xs font-bold text-foreground">
          MÃ PHIẾU: {ticketCode}
        </span>
        <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground">
          Đã tiếp nhận yêu cầu thành công!
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          Cảm ơn <strong className="text-foreground">{name}</strong>. Thư cảm ơn
          &amp; phiếu hẹn đã được gửi về email{" "}
          <strong className="font-mono text-foreground">{email}</strong> — kỹ
          thuật viên Fixed sẽ liên hệ số{" "}
          <strong className="font-mono text-foreground">{phone}</strong> trong
          vòng 15 phút.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setTicketCode(null);
              setName("");
              setPhone("");
              setEmail("");
              setAddress("Tân Phú");
              setIssue(defaultContext);
            }}
            className="border border-foreground/25 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground"
          >
            Gửi yêu cầu khác
          </button>
          <a
            href={STORE_INFO.zaloUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-primary-solid-text"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Nhắn Zalo nhanh hơn
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-card-border bg-card p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl leading-[1.2] font-extrabold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${formId}-name`}
              className="mb-1.5 block font-mono text-xs font-semibold text-foreground/80"
            >
              Họ và tên *
            </label>
            <input
              id={`${formId}-name`}
              name="customerName"
              type="text"
              autoComplete="name"
              required
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? `${formId}-name-err` : undefined}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFieldError("name");
              }}
              placeholder="Nguyễn Văn A"
              className={`h-11 w-full border bg-background px-3 text-sm text-foreground placeholder:text-muted/60 focus:outline-none ${fieldBorderClass(fieldErrors.name)}`}
            />
            {fieldErrors.name && (
              <p
                id={`${formId}-name-err`}
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`${formId}-phone`}
              className="mb-1.5 block font-mono text-xs font-semibold text-foreground/80"
            >
              Số điện thoại / Zalo *
            </label>
            <input
              id={`${formId}-phone`}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? `${formId}-phone-err` : undefined}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                clearFieldError("phone");
              }}
              placeholder="0909 xxx xxx"
              className={`h-11 w-full border bg-background px-3 font-mono text-sm text-foreground placeholder:text-muted/60 focus:outline-none ${fieldBorderClass(fieldErrors.phone)}`}
            />
            {fieldErrors.phone && (
              <p
                id={`${formId}-phone-err`}
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {fieldErrors.phone}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor={`${formId}-email`}
            className="mb-1.5 block font-mono text-xs font-semibold text-foreground/80"
          >
            Email nhận phiếu hẹn *
          </label>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? `${formId}-email-err` : undefined}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            placeholder="tenban@gmail.com"
            className={`h-11 w-full border bg-background px-3 text-sm text-foreground placeholder:text-muted/60 focus:outline-none ${fieldBorderClass(fieldErrors.email)}`}
          />
          {fieldErrors.email && (
            <p
              id={`${formId}-email-err`}
              role="alert"
              className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        {!compact && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor={`${formId}-address`}
                className="mb-1.5 block font-mono text-xs font-semibold text-foreground/80"
              >
                Khu vực / Địa chỉ
              </label>
              <input
                id={`${formId}-address`}
                name="address"
                type="text"
                autoComplete="address-level2"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="VD: Tân Phú, TP.HCM"
                className="h-11 w-full border border-card-border bg-background px-3 text-sm text-foreground placeholder:text-muted/60 focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <span className="mb-1.5 block font-mono text-xs font-semibold text-foreground/80">
                Loại thiết bị
              </span>
              <CustomSelect
                value={deviceType}
                onChange={setDeviceType}
                options={[
                  { value: "Laptop", label: "Laptop" },
                  { value: "Máy tính bàn", label: "Máy tính bàn (PC)" },
                  { value: "iMac/Macbook", label: "MacBook / iMac" },
                  { value: "Máy tính All-in-One", label: "All-in-One" },
                ]}
              />
            </div>

            <div>
              <span className="mb-1.5 block font-mono text-xs font-semibold text-foreground/80">
                Khung giờ dự kiến
              </span>
              <CustomSelect
                value={timeSlot}
                onChange={setTimeSlot}
                options={[
                  { value: "Sáng (8h-12h)", label: "Sáng (08:00 – 12:00)" },
                  { value: "Chiều (13h-17h)", label: "Chiều (13:00 – 17:00)" },
                  { value: "Tối (18h-20h)", label: "Tối (18:00 – 20:00)" },
                  { value: "Cuối tuần", label: "Cuối tuần" },
                ]}
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor={`${formId}-issue`}
            className="mb-1.5 block font-mono text-xs font-semibold text-foreground/80"
          >
            Mô tả tình trạng máy / nhu cầu
          </label>
          <textarea
            id={`${formId}-issue`}
            name="issue"
            rows={compact ? 3 : 4}
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            placeholder="VD: Dell Latitude 5420 bật không lên nguồn, hoặc muốn nâng RAM 16GB + vệ sinh máy..."
            className="w-full border border-card-border bg-background p-3 text-sm text-foreground placeholder:text-muted/60 focus:border-foreground focus:outline-none"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 items-center justify-center gap-2 bg-primary-solid px-7 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-primary-solid-text transition-opacity hover:opacity-85 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang gửi...
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Gửi yêu cầu ngay
              </>
            )}
          </button>

          <div className="flex items-center gap-4 font-mono text-xs text-muted">
            <a
              href={`tel:${STORE_INFO.hotlineRaw}`}
              className="inline-flex items-center gap-1.5 hover:text-foreground"
            >
              <Phone className="h-3.5 w-3.5" />
              {STORE_INFO.hotlineDisplay}
            </a>
            <a
              href={STORE_INFO.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-foreground"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Zalo 5 phút
            </a>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-muted">
          Thông tin của bạn được bảo vệ theo{" "}
          <Link
            href="/chinh-sach-bao-mat"
            className="underline hover:text-foreground"
          >
            Chính sách bảo mật
          </Link>{" "}
          và áp dụng{" "}
          <Link
            href="/chinh-sach-bao-hanh"
            className="underline hover:text-foreground"
          >
            Chính sách bảo hành
          </Link>{" "}
          minh bạch tại Fixed.
        </p>
      </form>
    </div>
  );
}
