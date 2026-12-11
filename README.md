# Programmers Lab - Educational Platform

Modern full-stack educational platform with student portal, teacher dashboard, and comprehensive admin panel.

## 🚀 Tech Stack

**Frontend:** Next.js 16 (React 19) • Tailwind CSS 4 • Framer Motion  
**Backend:** PHP 8 • MySQL 8 • Next.js API Routes  
**Auth:** Dual system (PHP Sessions + JWT tokens)  
**Email:** PHPMailer with SMTP  
**Hosting:** Apache + PHP (static export)

## 📁 Structure

```
├── src/app/          Next.js pages & API routes
├── src/components/   React components
├── src/lib/          Database & utilities
├── admin/            27 PHP admin modules
├── public/           Static assets
├── uploads/          User files
└── *.php             Auth, mailer, OTP system
```

## ⚡ Quick Start

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your database credentials

# Run development server
npm run dev
```

Access: `http://localhost:3000`

## 🔐 Features

- **Student Portal:** Enrollment, chat with teachers, certificates
- **Teacher Dashboard:** Student management, assignments, chat
- **Admin Panel:** 27 modules for complete platform management
- **Security:** Prepared statements, bcrypt hashing, CSRF protection, OTP verification
- **Real-time Chat:** Polling-based teacher-student messaging

## 🛠️ Build & Deploy

```bash
# Production build
npm run build

# Output: Static files in out/ directory
```

Upload `out/` contents + PHP files to your hosting.

## 📋 Requirements

- PHP 8.0+
- MySQL 8.0+
- Node.js 18+ (dev only)
- Apache with mod_rewrite

## 🔒 Security

- 100+ prepared SQL statements
- bcrypt password hashing (cost 12)
- CSRF token protection
- Session fingerprinting
- Rate limiting (5 attempts/15min)
- OTP 2FA for admin
- Input validation & sanitization

## 📧 Configuration

Set environment variables in `.env.local`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=programmerslab_db
MAIL_HOST=smtp.gmail.com
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-app-password
```

## 📚 API Endpoints

**Next.js:**
- `POST /api/contact` - Contact form
- `GET /api/courses` - Course list
- `POST /api/careers` - Job applications

**PHP:**
- `/admin/*.php` - 27 admin modules
- `/teacher-*.php` - Teacher portal
- `/get_chat_messages.php` - Chat polling

## 🗄️ Database

Schema auto-creates on first run. Includes 11 tables:
users, courses, enrollments, teachers, chat_messages, certificates, job_applications, contact_leads, portfolio, services, otp_verifications.

## 📄 License

Build by ProgrammersLab Team

---

**Status:** Production Ready • **Version:** 1.0.0
