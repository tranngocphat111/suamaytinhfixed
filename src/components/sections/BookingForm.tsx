"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, MessageCircle, Phone } from "lucide-react";
import { STORE_INFO } from "@/data/mockData";

interface BookingFormProps {
  compact?: boolean;
  defaultContext?: string;
  title?: string;
  subtitle?: string;
}

export function BookingForm({
  compact = false,
  defaultContext = "",
  title = "Đặt Lịch Sửa Chữa & Nhận Báo Giá",
  subtitle = "Để lại thông tin máy — kỹ thuật viên Fixed sẽ gọi hoặc nhắn Zalo xác nhận trong vòng 15 phút.",
}: BookingFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deviceType, setDeviceType] = useState("Laptop");
  const [timeSlot, setTimeSlot] = useState("Sáng (8h-12h)");
  const [issue, setIssue] = useState(defaultContext);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="border border-card-border bg-card p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-tight text-foreground">
          Đã tiếp nhận yêu cầu!
        </h3>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted">
          Cảm ơn <strong className="text-foreground">{name}</strong>. Kỹ thuật
          viên Fixed sẽ liên hệ số{" "}
          <strong className="font-mono text-foreground">{phone}</strong> trong
          vòng 15 phút để tư vấn và xác nhận lịch hẹn.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setName("");
              setPhone("");
              setAddress("");
              setIssue(defaultContext);
            }}
            className="border border-foreground/25 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:border-foreground"
          >
            Gửi yêu cầu khác
          </button>
          <a
            href={STORE_INFO.zaloUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-primary-solid px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-solid-text"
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
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          BOOKING · PHẢN HỒI TRONG 15 PHÚT
        </span>
        <h3 className="mt-1.5 font-display text-2xl leading-[1.2] font-extrabold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-muted">{subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
              Họ và tên *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nguyễn Văn A"
              className="h-10 w-full border border-card-border bg-background px-3 text-sm text-foreground placeholder:text-muted/60 focus:border-foreground focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
              Số điện thoại / Zalo *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0909 xxx xxx"
              className="h-10 w-full border border-card-border bg-background px-3 font-mono text-sm text-foreground placeholder:text-muted/60 focus:border-foreground focus:outline-none"
            />
          </div>
        </div>

        {!compact && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                Khu vực / Địa chỉ
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="VD: Tân Phú, TP.HCM"
                className="h-10 w-full border border-card-border bg-background px-3 text-sm text-foreground placeholder:text-muted/60 focus:border-foreground focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                Loại thiết bị
              </label>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value)}
                className="h-10 w-full border border-card-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="Laptop">Laptop</option>
                <option value="Máy tính bàn">Máy tính bàn (PC)</option>
                <option value="iMac/Macbook">MacBook / iMac</option>
                <option value="Máy tính All-in-One">All-in-One</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                Khung giờ dự kiến
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="h-10 w-full border border-card-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="Sáng (8h-12h)">Sáng (08:00 – 12:00)</option>
                <option value="Chiều (13h-17h)">Chiều (13:00 – 17:00)</option>
                <option value="Tối (18h-21h)">Tối (18:00 – 21:00)</option>
                <option value="Cuối tuần">Cuối tuần</option>
              </select>
            </div>
          </div>
        )}

        <div>
          <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
            Mô tả tình trạng máy / nhu cầu
          </label>
          <textarea
            rows={compact ? 3 : 4}
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            placeholder="VD: Dell Latitude 5420 bật không lên nguồn, hoặc muốn nâng RAM 16GB + vệ sinh máy..."
            className="w-full border border-card-border bg-background p-3 text-sm text-foreground placeholder:text-muted/60 focus:border-foreground focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 bg-primary-solid px-7 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-solid-text transition-opacity hover:opacity-85"
          >
            <Send className="h-3.5 w-3.5" />
            Gửi yêu cầu ngay
          </button>

          <div className="flex items-center gap-4 font-mono text-[11px] text-muted">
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
      </form>
    </div>
  );
}
