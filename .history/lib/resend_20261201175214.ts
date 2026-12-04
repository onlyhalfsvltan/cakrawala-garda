
import { Resend } from "resend";

type RegistrationStatusEmailProps = {
  to: string;
  fullName: string;
  agendaTitle: string;
  status: "approved" | "rejected";
  adminNotes?: string | null;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function sendRegistrationStatusEmail({
  to,
  fullName,
  agendaTitle,
  status,
  adminNotes,
}: RegistrationStatusEmailProps) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY belum dikonfigurasi.");
  }

  if (!from) {
    throw new Error("RESEND_FROM_EMAIL belum dikonfigurasi.");
  }

  const resend = new Resend(apiKey);

  const isApproved = status === "approved";

  const subject = isApproved
    ? `Pendaftaran Agenda Disetujui - ${agendaTitle}`
    : `Informasi Status Pendaftaran Agenda - ${agendaTitle}`;

  const statusText = isApproved ? "DISETUJUI" : "DITOLAK";

  const message = isApproved
    ? "Selamat! Pendaftaran Anda telah disetujui oleh pihak Yayasan Cakrawala Garda Indonesia. Silakan mengikuti informasi dan ketentuan kegiatan yang telah disampaikan."
    : "Mohon maaf, pendaftaran Anda belum dapat diterima oleh pihak Yayasan Cakrawala Garda Indonesia.";

  const safeName = escapeHtml(fullName);
  const safeAgenda = escapeHtml(agendaTitle);
  const safeMessage = escapeHtml(message);
  const safeNotes = adminNotes
    ? escapeHtml(adminNotes)
    : "";

  const html = `
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${subject}</title>
      </head>
      <body style="margin:0;padding:24px;background-color:#f7f7f2;font-family:Arial,sans-serif;color:#24352d;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;">
          <div style="background:#153f32;padding:28px;text-align:center;">
            <h1 style="margin:0;color:#ffffff;font-size:22px;">
              Cakrawala Garda
            </h1>
            <p style="margin:8px 0 0;color:#d8b76a;font-size:13px;">
              Yayasan Cakrawala Garda Indonesia
            </p>
          </div>

          <div style="padding:32px 28px;">
            <p style="font-size:15px;">Halo, <strong>${safeName}</strong>.</p>

            <p style="font-size:15px;line-height:1.7;">
              ${safeMessage}
            </p>

            <div style="margin:24px 0;padding:20px;background:#f7f7f2;border-radius:8px;">
              <p style="margin:0 0 8px;font-size:13px;color:#647067;">
                Agenda
              </p>
              <p style="margin:0 0 16px;font-size:16px;font-weight:bold;">
                ${safeAgenda}
              </p>

              <p style="margin:0 0 8px;font-size:13px;color:#647067;">
                Status pendaftaran
              </p>
              <p style="margin:0;font-size:16px;font-weight:bold;color:${isApproved ? "#237548" : "#b42318"};">
                ${statusText}
              </p>
            </div>

            ${
              safeNotes
                ? `
                  <div style="margin:20px 0;padding:16px;border-left:4px solid #d8b76a;background:#fffaf0;">
                    <p style="margin:0 0 8px;font-size:13px;font-weight:bold;">
                      Catatan dari admin
                    </p>
                    <p style="margin:0;font-size:14px;line-height:1.6;">
                      ${safeNotes}
                    </p>
                  </div>
                `
                : ""
            }

            <p style="font-size:14px;line-height:1.7;">
              Terima kasih atas partisipasi dan kepercayaan Anda kepada
              Yayasan Cakrawala Garda Indonesia.
            </p>
          </div>

          <div style="padding:20px;background:#f1f3ef;text-align:center;">
            <p style="margin:0;font-size:12px;color:#68746c;">
              Berdiri Atas Gerakan Hati Nurani. Sejak 2023.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  const { data, error } = await resend.emails.send({
    from,
    to,
    subject,
    html,
    text: [
      `Halo, ${fullName}.`,
      "",
      message,
      "",
      `Agenda: ${agendaTitle}`,
      `Status: ${statusText}`,
      adminNotes ? `Catatan admin: ${adminNotes}` : "",
      "",
      "Yayasan Cakrawala Garda Indonesia",
    ].filter(Boolean).join("\n"),
  });

  if (error) {
    throw new Error(`Gagal mengirim email: ${error.message}`);
  }

  return data;
}
