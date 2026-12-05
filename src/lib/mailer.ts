import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

interface LeadEmailPayload {
  code: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  deviceType: string;
  timeSlot: string;
  source: string;
  issue: string;
  createdAt?: Date | string;
}

function formatVietnamDateTime(dateInput?: Date | string): string {
  const date = dateInput ? new Date(dateInput) : new Date();
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function getMailerConfig() {
  const setting = await prisma.siteSetting.findUnique({
    where: { id: "default" },
  });

  const notifyEnabled = setting?.notifyEnabled ?? true;
  const notifyEmail = (
    setting?.notifyEmail ||
    process.env.NOTIFY_EMAIL ||
    setting?.email ||
    ""
  ).trim();
  const smtpHost = (
    process.env.SMTP_HOST ||
    setting?.smtpHost ||
    "smtp.gmail.com"
  ).trim();
  const smtpPort = Number(process.env.SMTP_PORT || setting?.smtpPort || 465);
  const smtpUser = (process.env.SMTP_USER || setting?.smtpUser || "").trim();
  const smtpPass = (process.env.SMTP_PASS || setting?.smtpPass || "").trim();

  return {
    notifyEnabled,
    notifyEmail,
    smtpHost,
    smtpPort,
    smtpUser,
    smtpPass,
    brandName: setting?.fullName || "Sửa Máy Tính Fixed",
    storeEmail: setting?.email || "sualaptopfixed@gmail.com",
    hotlineDisplay: setting?.hotlineDisplay || "0909 450 122",
    hotlineRaw: setting?.hotlineRaw || "0909450122",
    zaloUrl: setting?.zaloUrl || "https://zalo.me/0909450122",
    address:
      setting?.address ||
      "243 Tân Sơn Nhì, Phường Tân Sơn Nhì, Quận Tân Phú, TP.HCM",
    hoursWeekday: setting?.hoursWeekday || "Thứ 2 – Thứ 7: 08:00 – 21:00",
    hoursWeekend: setting?.hoursWeekend || "Chủ Nhật: 08:30 – 18:00",
  };
}

export async function sendLeadNotificationEmail(
  lead: LeadEmailPayload
): Promise<{ sent: boolean; reason?: string }> {
  try {
    const cfg = await getMailerConfig();
    if (!cfg.notifyEnabled) {
      return { sent: false, reason: "Email notifications disabled" };
    }
    if (!cfg.notifyEmail || !cfg.smtpUser || !cfg.smtpPass) {
      return { sent: false, reason: "SMTP credentials not configured yet" };
    }

    const transporter = nodemailer.createTransport({
      host: cfg.smtpHost,
      port: cfg.smtpPort,
      secure: cfg.smtpPort === 465,
      auth: {
        user: cfg.smtpUser,
        pass: cfg.smtpPass,
      },
    });

    const cleanPhone = lead.phone.replace(/\D+/g, "");
    const bookedAt = formatVietnamDateTime(lead.createdAt);
    const customerEmail = (lead.email || "").trim();
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; background: #ffffff; color: #0f172a;">
        <div style="background: #111111; color: #ffffff; padding: 20px 24px;">
          <p style="margin: 0; font-family: monospace; font-size: 11px; letter-spacing: 0.16em; opacity: 0.75;">FIXED · THÔNG BÁO ĐẶT LỊCH MỚI</p>
          <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 800;">Phiếu mới ${escapeHtml(lead.code)} — ${escapeHtml(lead.customerName)}</h1>
        </div>
        <div style="padding: 24px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #64748b; width: 150px;">Khách hàng</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-weight: 700;">${escapeHtml(lead.customerName)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Số điện thoại</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-weight: 700;">
                <a href="tel:${escapeHtml(cleanPhone)}" style="color: #0f172a; text-decoration: none;">${escapeHtml(lead.phone)}</a>
              </td>
            </tr>
            ${
              customerEmail
                ? `<tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Email khách</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">
                <a href="mailto:${escapeHtml(customerEmail)}" style="color: #0f172a; text-decoration: none;">${escapeHtml(customerEmail)}</a>
              </td>
            </tr>`
                : ""
            }
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Thiết bị</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">${escapeHtml(lead.deviceType)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Thời gian đặt</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; font-weight: 600;">${escapeHtml(bookedAt)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Khung giờ hẹn</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">${escapeHtml(lead.timeSlot)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Địa chỉ / Khu vực</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">${escapeHtml(lead.address || "Chưa cung cấp")}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Nguồn gửi</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e8f0;">${escapeHtml(lead.source)}</td>
            </tr>
          </table>

          <div style="margin-top: 20px; padding: 16px; background: #f8fafc; border-left: 3px solid #111111;">
            <p style="margin: 0 0 6px; font-family: monospace; font-size: 11px; text-transform: uppercase; color: #64748b;">Tình trạng lỗi / Yêu cầu</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-line;">${escapeHtml(lead.issue)}</p>
          </div>

          <p style="margin: 22px 0 0; font-size: 12px; color: #64748b;">
            Email tự động từ hệ thống đặt lịch ${escapeHtml(cfg.brandName)} (${escapeHtml(cfg.address)}).
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"${cfg.brandName}" <${cfg.smtpUser}>`,
      to: cfg.notifyEmail,
      replyTo: customerEmail || undefined,
      subject: `[FIXED] Đặt lịch mới ${lead.code} — ${lead.customerName} (${lead.phone})`,
      html,
    });

    return { sent: true };
  } catch (err) {
    console.error("Send lead email error:", err);
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "SMTP error",
    };
  }
}

export async function sendCustomerBookingConfirmationEmail(
  lead: LeadEmailPayload
): Promise<{ sent: boolean; reason?: string }> {
  try {
    const customerEmail = (lead.email || "").trim();
    if (!customerEmail) {
      return { sent: false, reason: "Customer email missing" };
    }

    const cfg = await getMailerConfig();
    if (!cfg.smtpUser || !cfg.smtpPass) {
      return { sent: false, reason: "SMTP credentials not configured yet" };
    }

    const transporter = nodemailer.createTransport({
      host: cfg.smtpHost,
      port: cfg.smtpPort,
      secure: cfg.smtpPort === 465,
      auth: {
        user: cfg.smtpUser,
        pass: cfg.smtpPass,
      },
    });

    const bookedAt = formatVietnamDateTime(lead.createdAt);
    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; background: #ffffff; color: #0f172a;">
        <div style="background: #111111; color: #ffffff; padding: 24px;">
          <p style="margin: 0; font-family: monospace; font-size: 11px; letter-spacing: 0.16em; opacity: 0.75;">FIXED · THƯ CẢM ƠN &amp; PHIẾU HẸN</p>
          <h1 style="margin: 8px 0 0; font-size: 22px; font-weight: 800;">Cảm ơn ${escapeHtml(lead.customerName)} đã đặt lịch!</h1>
          <p style="margin: 8px 0 0; font-size: 13px; line-height: 1.5; opacity: 0.85;">
            Yêu cầu của bạn đã được tiếp nhận tại ${escapeHtml(cfg.brandName)}. Kỹ thuật viên sẽ liên hệ xác nhận và tư vấn trong vòng 15 phút.
          </p>
        </div>

        <div style="padding: 24px;">
          <!-- Ticket Code Banner -->
          <div style="border: 1px solid #0f172a; background: #f8fafc; padding: 16px 20px; margin-bottom: 22px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td>
                  <p style="margin: 0; font-family: monospace; font-size: 11px; letter-spacing: 0.14em; color: #64748b; text-transform: uppercase;">Mã phiếu hẹn của bạn</p>
                  <p style="margin: 4px 0 0; font-family: monospace; font-size: 22px; font-weight: 800; color: #0f172a; letter-spacing: 0.04em;">${escapeHtml(lead.code)}</p>
                </td>
                <td style="text-align: right; vertical-align: bottom;">
                  <p style="margin: 0; font-family: monospace; font-size: 11px; color: #64748b;">Thời gian đặt</p>
                  <p style="margin: 3px 0 0; font-family: monospace; font-size: 12px; font-weight: 700; color: #0f172a;">${escapeHtml(bookedAt)}</p>
                </td>
              </tr>
            </table>
          </div>

          <!-- Appointment Details -->
          <p style="margin: 0 0 8px; font-family: monospace; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: #64748b; text-transform: uppercase;">Chi tiết phiếu hẹn</p>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0; color: #64748b; width: 150px;">Khách hàng</td>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0; font-weight: 700;">${escapeHtml(lead.customerName)}</td>
            </tr>
            <tr>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Số điện thoại</td>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0; font-weight: 600;">${escapeHtml(lead.phone)}</td>
            </tr>
            <tr>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Thiết bị</td>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0;">${escapeHtml(lead.deviceType)}</td>
            </tr>
            <tr>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Khung giờ dự kiến</td>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0; font-weight: 600;">${escapeHtml(lead.timeSlot)}</td>
            </tr>
            <tr>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0; color: #64748b;">Khu vực</td>
              <td style="padding: 9px 0; border-bottom: 1px solid #e2e8f0;">${escapeHtml(lead.address || "Tân Phú")}</td>
            </tr>
          </table>

          <div style="margin-top: 16px; padding: 14px 16px; background: #f8fafc; border-left: 3px solid #111111;">
            <p style="margin: 0 0 4px; font-family: monospace; font-size: 11px; text-transform: uppercase; color: #64748b;">Nội dung yêu cầu / Tình trạng máy</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-line;">${escapeHtml(lead.issue)}</p>
          </div>

          <p style="margin: 18px 0 0; font-size: 13px; line-height: 1.6; color: #334155;">
            Khi ghé cửa hàng, bạn chỉ cần đọc <strong>mã phiếu ${escapeHtml(lead.code)}</strong> hoặc <strong>số điện thoại</strong> để được ưu tiên kiểm tra miễn phí ngay mà không cần chờ đợi.
          </p>

          <!-- Store Info & Quick Actions -->
          <div style="margin-top: 22px; padding: 18px; border: 1px solid #e2e8f0; background: #f8fafc;">
            <p style="margin: 0 0 8px; font-size: 14px; font-weight: 800; color: #0f172a;">${escapeHtml(cfg.brandName)}</p>
            <p style="margin: 0 0 4px; font-size: 13px; color: #334155;"><strong>Địa chỉ:</strong> ${escapeHtml(cfg.address)}</p>
            <p style="margin: 0 0 4px; font-size: 13px; color: #334155;"><strong>Hotline / Zalo:</strong> <a href="tel:${escapeHtml(cfg.hotlineRaw)}" style="color: #0f172a; font-weight: 700; text-decoration: none;">${escapeHtml(cfg.hotlineDisplay)}</a></p>
            <p style="margin: 0; font-size: 12px; color: #64748b;">${escapeHtml(cfg.hoursWeekday)} · ${escapeHtml(cfg.hoursWeekend)}</p>
            <div style="margin-top: 14px;">
              <a href="${escapeHtml(cfg.zaloUrl)}" style="display: inline-block; background: #111111; color: #ffffff; padding: 10px 18px; font-family: monospace; font-size: 12px; font-weight: 700; text-decoration: none; text-transform: uppercase; letter-spacing: 0.08em;">Nhắn Zalo kỹ thuật viên</a>
            </div>
          </div>

          <p style="margin: 20px 0 0; font-size: 12px; color: #64748b; text-align: center;">
            Kiểm tra miễn phí 100% · Báo giá trước khi sửa · Ngồi xem trực tiếp lấy liền
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"${cfg.brandName}" <${cfg.smtpUser}>`,
      to: customerEmail,
      replyTo: cfg.storeEmail || cfg.notifyEmail || undefined,
      subject: `[FIXED] Thư cảm ơn & Phiếu hẹn ${lead.code}`,
      html,
    });

    return { sent: true };
  } catch (err) {
    console.error("Send customer confirmation email error:", err);
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "SMTP error",
    };
  }
}

export async function sendTestNotificationEmail(): Promise<{
  to: string;
}> {
  const cfg = await getMailerConfig();
  if (!cfg.notifyEmail) {
    throw new Error("Vui lòng nhập Email nhận thông báo và lưu lại trước khi test.");
  }
  if (!cfg.smtpUser || !cfg.smtpPass) {
    throw new Error(
      "Máy chủ gửi email chưa được kích hoạt. Vui lòng liên hệ kỹ thuật viên cấu hình tài khoản gửi thư trên server."
    );
  }

  const transporter = nodemailer.createTransport({
    host: cfg.smtpHost,
    port: cfg.smtpPort,
    secure: cfg.smtpPort === 465,
    auth: {
      user: cfg.smtpUser,
      pass: cfg.smtpPass,
    },
  });

  await transporter.sendMail({
    from: `"${cfg.brandName}" <${cfg.smtpUser}>`,
    to: cfg.notifyEmail,
    subject: `[FIXED] Kiểm tra kết nối Email nhận đặt lịch thành công`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; border: 1px solid #e2e8f0; padding: 24px;">
        <h2 style="margin: 0 0 10px; color: #0f172a;">Kết nối Email thông báo thành công!</h2>
        <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #475569;">
          Từ bây giờ, mỗi khi khách hàng điền form đặt lịch hoặc yêu cầu báo giá trên website <strong>${escapeHtml(cfg.brandName)}</strong>, hệ thống sẽ tự động gửi chi tiết phiếu máy về hộp thư <strong>${escapeHtml(cfg.notifyEmail)}</strong>.
        </p>
      </div>
    `,
  });

  return { to: cfg.notifyEmail };
}
