const { getTransporter } = require('../config/mailer');

const formatEventDate = (dateValue) => {
  try {
    return new Date(dateValue).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return String(dateValue);
  }
};

const sendRegistrationConfirmation = async ({
  to,
  participantName,
  registrationId,
  eventName,
  ticketCategoryName,
  eventDate,
  startTime,
  endTime,
  venue,
  eventType,
  organizationName,
}) => {
  const transporter = getTransporter();
  const formattedDate = formatEventDate(eventDate);
  const from = process.env.EMAIL_FROM || 'Eventify <noreply@eventify.app>';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #4f46e5; padding: 28px 32px; color: #ffffff;">
        <p style="margin: 0; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.9;">Registration Confirmed</p>
        <h1 style="margin: 8px 0 0; font-size: 24px; font-weight: 700;">${eventName}</h1>
      </div>
      <div style="padding: 32px; color: #0f172a;">
        <p style="margin: 0 0 16px; font-size: 16px;">Hi <strong>${participantName}</strong>,</p>
        <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #475569;">
          Your spot has been confirmed by <strong>${organizationName || 'the event organizer'}</strong>. Please keep your Registration ID handy for check-in.
        </p>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px; margin-bottom: 24px;">
          <p style="margin: 0 0 10px; font-size: 13px; color: #64748b;">REGISTRATION ID</p>
          <p style="margin: 0 0 18px; font-size: 22px; font-weight: 700; color: #4f46e5; letter-spacing: 0.04em;">${registrationId}</p>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 6px 0; color: #64748b; width: 130px;">Pass Type</td>
              <td style="padding: 6px 0; font-weight: 600;">${ticketCategoryName} (Free)</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b;">Date</td>
              <td style="padding: 6px 0; font-weight: 600;">${formattedDate}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b;">Time</td>
              <td style="padding: 6px 0; font-weight: 600;">${startTime}${endTime ? ` - ${endTime}` : ''}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b;">Format</td>
              <td style="padding: 6px 0; font-weight: 600;">${eventType}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #64748b;">Location</td>
              <td style="padding: 6px 0; font-weight: 600;">${venue}</td>
            </tr>
          </table>
        </div>
        <p style="margin: 0; font-size: 13px; color: #64748b;">Powered by Eventify</p>
      </div>
    </div>
  `;

  const text = `Registration Confirmed for ${eventName}\n\nHi ${participantName},\nRegistration ID: ${registrationId}\nTicket: ${ticketCategoryName}\nDate: ${formattedDate}\nTime: ${startTime} - ${endTime}\nLocation: ${venue}\n`;

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject: `Registration Confirmed: ${eventName} (${registrationId})`,
      text,
      html,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email send warning (non-blocking):', err.message);
    return { sent: false, error: err.message };
  }
};

module.exports = {
  sendRegistrationConfirmation,
};
