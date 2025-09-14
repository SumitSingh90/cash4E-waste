const nodemailer = require("nodemailer");

function generateOTP(length = 6) {
  const digits = "0123456789";
  let otp = "";
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
}

async function sendOtpMail(toEmail, username) {
  const otp = generateOTP();

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: 'sumitrothan8@gmail.com',
      pass: 'nvit ammz tevy nijh'
    },
  });

  const mailOptions = {
    from: 'sumitrothan8@gmail.com',
    to: toEmail,
    subject: "Verify your email - Cash4E-Waste",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; padding: 20px; border-radius: 10px;">
        <h2 style="color: #2c3e50;">Email Verification OTP</h2>
        <p>Hi <strong>${username}</strong>,</p>
        <p>Use the OTP below to complete your signup for <strong>Cash4E-Waste</strong>. This code is valid for the next <strong>10 minutes</strong>.</p>
        <div style="background-color: #f0f0f0; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <span style="font-size: 32px; letter-spacing: 4px; font-weight: bold; color: #27ae60;">${otp}</span>
        </div>
        <p>If you didn’t request this, please ignore this email.</p>
        <p>Thanks,<br><strong>Cash4E-Waste Team</strong></p>
        <hr style="margin-top: 30px;" />
        <p style="font-size: 12px; color: gray;">This is an automated message, please do not reply.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
  return otp; // return OTP so you can verify later
}

module.exports = { sendOtpMail };
