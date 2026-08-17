const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5500;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Configure SMTP Transporter using Gowtham's Gmail & App Passkey with IPv4
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // SSL
    auth: {
        user: 'bavayuva789@gmail.com',
        pass: 'uaescwwwfwoffcgy'
    },
    tls: {
        rejectUnauthorized: false
    }
});

// Verify SMTP connection on startup
transporter.verify((error, success) => {
    if (error) {
        console.error('⚠️ SMTP Connection Error:', error);
    } else {
        console.log('✅ SMTP Server Ready & Connected: bavayuva789@gmail.com');
    }
});

const fs = require('fs');

// Ensure data file exists for local backup
const MESSAGES_FILE = path.join(__dirname, 'contact_messages.json');
if (!fs.existsSync(MESSAGES_FILE)) {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify([], null, 2));
}

// API: Contact Form Submission
app.post('/api/send-email', async (req, res) => {
    const { name, email, subject, message } = req.body;

    if (!email || !message) {
        return res.status(400).json({ success: false, error: 'Email and message are required.' });
    }

    const senderName = name || 'Friend / Recruiter';
    const msgSubject = subject || `New Project Inquiry from ${senderName}`;
    const newEntry = {
        id: Date.now(),
        name: senderName,
        email,
        subject: msgSubject,
        message,
        timestamp: new Date().toISOString()
    };

    // 1. Always save to local archive
    try {
        const currentData = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8') || '[]');
        currentData.push(newEntry);
        fs.writeFileSync(MESSAGES_FILE, JSON.stringify(currentData, null, 2));
        console.log(`📩 New message recorded from ${senderName} (${email})`);
    } catch (e) {
        console.error('Error saving message to local archive:', e);
    }

    // 2. Attempt SMTP dispatch
    let emailSent = false;
    try {
        await transporter.sendMail({
            from: `"Portfolio Contact Form" <bavayuva789@gmail.com>`,
            to: 'bavayuva789@gmail.com',
            replyTo: email,
            subject: `🚀 ${msgSubject}`,
            html: `
                <div style="font-family: Arial, sans-serif; background: #06121f; color: #f0f4f8; padding: 28px; border-radius: 16px;">
                    <h2 style="color: #67e8f9; margin-top: 0;">New Message from Portfolio</h2>
                    <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.15); margin: 20px 0;" />
                    <p style="font-size: 16px;"><strong>Name:</strong> ${senderName}</p>
                    <p style="font-size: 16px;"><strong>Email:</strong> <a href="mailto:${email}" style="color: #38bdf8;">${email}</a></p>
                    <p style="font-size: 16px;"><strong>Subject:</strong> ${msgSubject}</p>
                    <div style="background: #131c31; padding: 20px; border-radius: 12px; border-left: 4px solid #2a52d8; margin-top: 15px;">
                        <p style="font-size: 15px; line-height: 1.6; white-space: pre-wrap; margin: 0;">${message}</p>
                    </div>
                    <p style="color: #94a3b8; font-size: 12px; margin-top: 25px;">Sent from Gowtham's Portfolio · ${new Date().toLocaleString()}</p>
                </div>
            `
        });

        await transporter.sendMail({
            from: `"Gowtham Yuvaraj" <bavayuva789@gmail.com>`,
            to: email,
            subject: `Thank you for reaching out, ${senderName}! — Gowtham Yuvaraj`,
            html: `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                </head>
                <body style="margin:0;padding:0;background-color:#06121f;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#06121f;padding:40px 15px;">
                        <tr>
                            <td align="center">
                                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width:580px;background:linear-gradient(180deg,#0e1e36 0%,#091322 100%);border:1px solid rgba(255,255,255,0.12);border-radius:24px;overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,0.6);">
                                    <!-- Top Rainbow Glow Bar -->
                                    <tr>
                                        <td style="height:5px;background:linear-gradient(90deg,#2a52d8,#38bdf8,#a855f7);"></td>
                                    </tr>
                                    <!-- Header with Brand Icon -->
                                    <tr>
                                        <td style="padding:36px 36px 20px;text-align:center;">
                                            <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin:0 auto 16px;">
                                                <tr>
                                                    <td style="width:48px;height:48px;background:linear-gradient(135deg,#2a52d8,#38bdf8);border-radius:14px;text-align:center;vertical-align:middle;color:#ffffff;font-size:22px;font-weight:bold;box-shadow:0 8px 20px rgba(42,82,216,0.4);">
                                                        G
                                                    </td>
                                                </tr>
                                            </table>
                                            <h1 style="margin:0;font-size:24px;font-weight:700;color:#ffffff;letter-spacing:-0.02em;">Thank You for Visiting!</h1>
                                            <p style="margin:8px 0 0;font-size:14px;color:#94a3b8;">Gowtham Yuvaraj · Full-Stack Developer & AI Specialist</p>
                                        </td>
                                    </tr>
                                    <!-- Main Body -->
                                    <tr>
                                        <td style="padding:0 36px 30px;color:#cbd5e1;font-size:15px;line-height:1.7;">
                                            <p style="margin-top:0;color:#ffffff;font-size:16px;">
                                                Dear <strong>${senderName}</strong>,
                                            </p>
                                            <p>
                                                Thank you so much for taking the time to visit my portfolio and for reaching out. I truly appreciate your interest and your valuable message:
                                            </p>
                                            <!-- Message Quote Card -->
                                            <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin:20px 0;background:rgba(255,255,255,0.04);border-left:4px solid #38bdf8;border-radius:0 12px 12px 0;">
                                                <tr>
                                                    <td style="padding:16px 20px;font-size:14px;color:#e2e8f0;font-style:italic;">
                                                        "${message.length > 220 ? message.substring(0, 220) + '...' : message}"
                                                    </td>
                                                </tr>
                                            </table>
                                            <p>
                                                I have received your note and will review it carefully. You can expect a thoughtful response from me within <strong>24 hours</strong>. If your request is urgent, please feel free to connect with me directly on LinkedIn.
                                            </p>
                                            <p style="margin-bottom:0;">
                                                Wishing you a wonderful day, and I look forward to the opportunity of collaborating together!
                                            </p>
                                        </td>
                                    </tr>
                                    <!-- Action Buttons -->
                                    <tr>
                                        <td style="padding:0 36px 36px;text-align:center;">
                                            <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin:0 auto;">
                                                <tr>
                                                    <td style="padding:0 6px;">
                                                        <a href="https://www.linkedin.com/in/gowtham-yuvaraj-43a620380" target="_blank" style="display:inline-block;padding:12px 24px;background:#2a52d8;color:#ffffff;text-decoration:none;border-radius:9999px;font-size:14px;font-weight:600;box-shadow:0 4px 15px rgba(42,82,216,0.4);">
                                                            Connect on LinkedIn ↗
                                                        </a>
                                                    </td>
                                                    <td style="padding:0 6px;">
                                                        <a href="https://github.com/gowtham11112007" target="_blank" style="display:inline-block;padding:12px 24px;background:rgba(255,255,255,0.08);color:#ffffff;text-decoration:none;border:1px solid rgba(255,255,255,0.18);border-radius:9999px;font-size:14px;font-weight:600;">
                                                            Explore Repositories ↗
                                                        </a>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                    <!-- Footer -->
                                    <tr>
                                        <td style="padding:24px 36px;background:rgba(0,0,0,0.25);border-top:1px solid rgba(255,255,255,0.06);text-align:center;font-size:13px;color:#64748b;">
                                            <p style="margin:0 0 4px;color:#94a3b8;font-weight:600;">Gowtham Yuvaraj</p>
                                            <p style="margin:0;font-size:12px;">Saveetha Institute of Medical and Technical Sciences (SIMATS) · Chennai, India</p>
                                            <p style="margin:8px 0 0;font-size:11px;color:#475569;">© 2026 Gowtham · All Rights Reserved</p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
            `
        });
        emailSent = true;
    } catch (err) {
        console.warn('⚠️ SMTP send warning (saved to local backup):', err.message);
    }

    return res.json({ 
        success: true, 
        delivered: emailSent,
        message: `Thank you, ${senderName}! Your message has been received and confirmed.` 
    });
});

// API: Newsletter Subscription
app.post('/api/subscribe', async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ success: false, error: 'Email is required.' });
    }

    try {
        // 1. Notify Gowtham
        await transporter.sendMail({
            from: `"Portfolio Newsletter" <bavayuva789@gmail.com>`,
            to: 'bavayuva789@gmail.com',
            subject: `📬 New Newsletter Subscriber: ${email}`,
            html: `
                <div style="font-family: Arial, sans-serif; background: #06121f; color: #f0f4f8; padding: 24px; border-radius: 12px;">
                    <h3 style="color: #38bdf8;">New Subscriber Registered</h3>
                    <p><strong>Email:</strong> ${email}</p>
                    <p style="color: #94a3b8; font-size: 12px;">Timestamp: ${new Date().toLocaleString()}</p>
                </div>
            `
        });

        // 2. Thank Subscriber with polite, attractive template
        await transporter.sendMail({
            from: `"Gowtham Yuvaraj" <bavayuva789@gmail.com>`,
            to: email,
            subject: `Welcome to My Developer Updates! — Gowtham Yuvaraj`,
            html: `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                </head>
                <body style="margin:0;padding:0;background-color:#06121f;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#06121f;padding:40px 15px;">
                        <tr>
                            <td align="center">
                                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width:580px;background:linear-gradient(180deg,#0e1e36 0%,#091322 100%);border:1px solid rgba(255,255,255,0.12);border-radius:24px;overflow:hidden;box-shadow:0 25px 60px rgba(0,0,0,0.6);">
                                    <tr>
                                        <td style="height:5px;background:linear-gradient(90deg,#2a52d8,#38bdf8,#a855f7);"></td>
                                    </tr>
                                    <tr>
                                        <td style="padding:36px 36px 20px;text-align:center;">
                                            <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin:0 auto 16px;">
                                                <tr>
                                                    <td style="width:48px;height:48px;background:linear-gradient(135deg,#2a52d8,#38bdf8);border-radius:14px;text-align:center;vertical-align:middle;color:#ffffff;font-size:22px;font-weight:bold;box-shadow:0 8px 20px rgba(42,82,216,0.4);">
                                                        G
                                                    </td>
                                                </tr>
                                            </table>
                                            <h1 style="margin:0;font-size:24px;font-weight:700;color:#ffffff;">Thank You for Subscribing!</h1>
                                            <p style="margin:8px 0 0;font-size:14px;color:#94a3b8;">Gowtham Yuvaraj · Full-Stack Developer & AI Specialist</p>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding:0 36px 30px;color:#cbd5e1;font-size:15px;line-height:1.7;">
                                            <p style="margin-top:0;color:#ffffff;font-size:16px;">
                                                Hello and welcome,
                                            </p>
                                            <p>
                                                Thank you very much for following my work and journey. It is a genuine pleasure to connect with you.
                                            </p>
                                            <p>
                                                You will be among the first to receive updates when I publish new open-source projects, AI applications, or technical insights.
                                            </p>
                                            <p style="margin-bottom:0;">
                                                In the meantime, feel free to explore my latest repositories or connect with me on LinkedIn.
                                            </p>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding:0 36px 36px;text-align:center;">
                                            <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin:0 auto;">
                                                <tr>
                                                    <td style="padding:0 6px;">
                                                        <a href="https://www.linkedin.com/in/gowtham-yuvaraj-43a620380" target="_blank" style="display:inline-block;padding:12px 24px;background:#2a52d8;color:#ffffff;text-decoration:none;border-radius:9999px;font-size:14px;font-weight:600;">
                                                            LinkedIn Profile ↗
                                                        </a>
                                                    </td>
                                                    <td style="padding:0 6px;">
                                                        <a href="https://github.com/gowtham11112007" target="_blank" style="display:inline-block;padding:12px 24px;background:rgba(255,255,255,0.08);color:#ffffff;text-decoration:none;border:1px solid rgba(255,255,255,0.18);border-radius:9999px;font-size:14px;font-weight:600;">
                                                            GitHub Repositories ↗
                                                        </a>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding:24px 36px;background:rgba(0,0,0,0.25);border-top:1px solid rgba(255,255,255,0.06);text-align:center;font-size:13px;color:#64748b;">
                                            <p style="margin:0 0 4px;color:#94a3b8;font-weight:600;">Gowtham Yuvaraj</p>
                                            <p style="margin:0;font-size:12px;">Saveetha Institute of Medical and Technical Sciences (SIMATS)</p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
            `
        });

        res.json({ success: true, message: 'Subscribed successfully!' });
    } catch (err) {
        console.error('Error with newsletter:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Fallback for SPA routing
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`🚀 Portfolio server running smoothly at http://localhost:${PORT}`);
    });
}

module.exports = app;
