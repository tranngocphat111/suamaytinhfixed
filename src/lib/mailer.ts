import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

interface LeadEmailPayload {
  code: string;
  customerName: string;
  phone: string;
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
            Email tự động từ hệ thống đặt lịch ${escapeHtml(cfg.brandName)} (243 Tân Sơn Nhì, Tân Phú, TP.HCM).
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"${cfg.brandName}" <${cfg.smtpUser}>`,
      to: cfg.notifyEmail,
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
