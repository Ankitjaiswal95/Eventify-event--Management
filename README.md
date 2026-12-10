# Eventify – Event Management & Registration Platform

A complete, production-quality full-stack MERN (MongoDB, Express.js, React.js, Node.js) SaaS web application built for organizations to create events, visually design custom event landing pages without coding, configure dynamic registration forms, manage free ticket categories with race-safe capacity controls, and track participants.

---

## 1. Project Overview

**Eventify** empowers student clubs, developer communities, educational institutions, and enterprises to launch branded event pages and manage end-to-end free attendee registrations from a single SaaS workspace.

Instead of relying on static templates or third-party form tools, Eventify combines:
- **Multi-tenant Organization Management** with server-side ownership isolation
- **Visual No-Code Landing Page Builder** with multi-template support, theming, section reordering, and live preview
- **Dynamic Registration Form Builder** supporting 9 field types and live frontend + backend validation
- **Atomic Ticket Capacity Engine** preventing overbooking under concurrent registrations
- **Participant Analytics & CSV Export** alongside a **Platform Admin Console**

---

## 2. Project Features

- **Organization Auth & Security**: JWT authentication, bcrypt password hashing (12 rounds), profile/logo management, server-side ownership checks on every private event endpoint, and rate limiting.
- **Organization SaaS Dashboard**: Live stats (Total Events, Active Events, Total Registrations, Upcoming Events), 14-day registration trend chart (Recharts), upcoming/past event lists, recent registrations, and quick actions.
- **Event Creation & Lifecycle**: Full CRUD with Multer + Cloudinary (with automatic local `/uploads` fallback), unique URL-friendly slugs (`/event/:slug`), Draft / Published / Closed / Cancelled states.
- **Visual Landing Page Builder**:
  - 3 templates (`Modern SaaS Summit`, `Minimal Editorial`, `Tech Conference Dark`)
  - Theme customization (primary/secondary/background/surface colors, font families, solid/outline buttons, corner radius)
  - Banner & additional gallery image uploads
  - 9 structured sections: Hero, About, Highlights, Schedule, Speakers/Guests, Sponsors, Venue Details, FAQs, Contact Information
  - Add, remove, edit, enable/disable, and reorder sections (Up/Down) with real-time Desktop & Mobile Live Preview
- **Dynamic Registration Form Builder**:
  - 11 one-click default fields (Full Name, Email, Phone, College/University, Course/Branch, Year of Study, Company, Designation, Age, Gender, Address)
  - 9 field types: Short Text, Long Text, Email, Phone, Number, Dropdown, Radio, Checkbox, Date
  - Custom field creation, required/optional toggles, option editing, and Up/Down reordering
- **Free Ticket Categories & Atomic Capacity**:
  - Multiple free pass tiers (e.g., General Pass, Student Pass, VIP Pass) with independent quantities and registration date windows
  - Event-level maximum capacity cap
  - Atomic MongoDB conditional `findOneAndUpdate` to guarantee zero overbooking under concurrent traffic
- **Public Event Page & Registration**:
  - Accessible at `/event/:slug` without login
  - Renders saved landing page customization, available ticket passes, remaining seat counts, and dynamic form
  - Duplicate email registration protection, unique Registration ID generation (`EVT-YYYY-XXXXXX`), confirmation page, and Nodemailer confirmation email
- **Participant Management & CSV Export**:
  - Search by Registration ID, name, email, or phone
  - Filter by ticket category and registration date range
  - Inspect full dynamic form responses in a detail modal
  - One-click RFC-4180 CSV export including custom form columns
- **Admin Panel (Bonus)**:
  - Separate Admin authentication & role-based authorization
  - Platform-wide statistics, organization activation/deactivation, and event moderation

---

## 3. Technology Stack

### Frontend
- **React.js (v18)** with **Vite**
- **Tailwind CSS** (SaaS design system inspired by Linear, Stripe, Vercel, Notion)
- **React Router DOM (v7)**
- **Axios** (interceptors for JWT & error handling)
- **React Hook Form**
- **Lucide React** icons
- **Recharts** (analytics charts)
- **React Hot Toast** (notifications)

### Backend
- **Node.js** & **Express.js** (MVC Architecture)
- **MongoDB** & **Mongoose**
- **JWT (`jsonwebtoken`)** & **`bcryptjs`**
- **Multer** & **Cloudinary** (with local storage fallback)
- **Nodemailer** (with JSON transport fallback for local dev)
- **Helmet**, **CORS**, **`express-rate-limit`**, **`express-validator`**, **Morgan**

---

## 4. Why MongoDB Was Selected

1. **Flexible Document Schema for Visual Builders**: Landing page configurations (`sections` with heterogeneous `data` objects like schedule items, speakers, sponsors, FAQs) and dynamic registration forms (`fields` + `customResponses`) naturally map to MongoDB's flexible nested documents and `Mixed` types without rigid EAV join tables.
2. **Atomic Single-Document Updates for Seat Capacity**: Storing `ticketCategories` and `registeredCount` within the `Event` document enables atomic conditional `findOneAndUpdate` operations with `$expr` and positional `$` updates, preventing overbooking race conditions even on standalone MongoDB instances without requiring multi-table SQL locks.
3. **Rich Indexing & Aggregations**: Compound partial unique indexes prevent duplicate confirmed registrations per email per event, while MongoDB aggregation pipelines power dashboard time-series charts and admin analytics cleanly.

---

## 5. Project Architecture

- **Backend (MVC + Services)**:
  - `models/`: Mongoose schemas (`Organization`, `Event`, `Registration`, `Admin`) with indexes and pre-save hooks
  - `controllers/`: Request orchestration & HTTP responses
  - `services/`: Reusable infrastructure (`uploadService`, `emailService`)
  - `middleware/`: Auth (`protect`, `requireRole`), server-side `verifyEventOwnership`, Multer upload, rate limiters, centralized error handler
  - `routes/`: Clean REST resource routing
- **Frontend (Modular SPA)**:
  - `context/` & `hooks/`: Centralized JWT session management (`AuthContext`, `useAuth`)
  - `services/`: Typed API client modules over Axios
  - `components/`: Reusable UI primitives (`DynamicFormRenderer`, `LandingPageRenderer`, `StatsCard`, `ConfirmDialog`, `ProtectedRoute`)
  - `layouts/`: `DashboardLayout` (responsive sidebar + mobile drawer) & `PublicLayout`
  - `pages/`: Feature-grouped pages (`auth/`, `dashboard/`, `events/`, `public/`, `admin/`)

---

## 6. Folder Structure

```text
eventify/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── db.js
│   │   └── mailer.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── eventController.js
│   │   ├── participantController.js
│   │   ├── publicController.js
│   │   └── uploadController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── rateLimitMiddleware.js
│   │   ├── uploadMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Event.js
│   │   ├── Organization.js
│   │   └── Registration.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── publicRoutes.js
│   │   └── uploadRoutes.js
│   ├── services/
│   │   ├── emailService.js
│   │   └── uploadService.js
│   ├── uploads/
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── asyncHandler.js
│   │   ├── defaultEventConfig.js
│   │   ├── seedAdmin.js
│   │   └── slugify.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── events/
│   │   │   ├── forms/
│   │   │   └── landing/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── events/
│   │   │   └── public/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 7. Database Schema

- **Organization**: `name`, `email` (unique), `phone`, `password` (bcrypt hashed, `select: false`), `logo`, `description`, `status` (`active | inactive`), `role` (`organization`), `timestamps`.
- **Admin**: `name`, `email` (unique), `password` (bcrypt hashed, `select: false`), `role` (`admin`), `timestamps`.
- **Event**: `organizationId` (ref `Organization`), `name`, `slug` (unique), `description`, `category`, `date`, `startTime`, `endTime`, `venue`, `eventType` (`Online | Offline`), `organizerDetails` (`{ name, email, phone }`), `banner`, `logo`, `landingPage` (`{ templateId, theme, hero, additionalImages, sections[] }`), `registrationForm` (`{ fields[] }`), `ticketCategories` (`[{ name, description, quantity, bookedCount, startDate, endDate }]`), `maxRegistrations`, `registeredCount`, `status` (`Draft | Published | Closed | Cancelled`), `timestamps`.
- **Registration**: `eventId` (ref `Event`), `organizationId` (ref `Organization`), `registrationId` (unique), `participantDetails` (`{ name, email, phone }`), `customResponses` (`Mixed`), `ticketCategoryId`, `ticketCategoryName`, `registrationDate`, `status` (`Confirmed | Cancelled`), `timestamps`. Includes a partial unique index on `{ eventId, 'participantDetails.email' }` where `status: 'Confirmed'`.

---

## 8. API Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register organization (multipart/form-data or JSON)
- `POST /api/auth/login` — Login organization, returns JWT
- `POST /api/auth/logout` — Logout acknowledgment
- `GET /api/auth/me` — Get current authenticated user (`Protected`)
- `PUT /api/auth/profile` — Update organization profile & logo (`Protected`)
- `PUT /api/auth/password` — Update organization password (`Protected`)

### Events & Builders (`/api/events` — Protected + Server-Side Ownership Verified)
- `POST /api/events` — Create event (multipart/form-data for banner & logo)
- `GET /api/events` — List organization's events (supports `status`, `search`, `page`, `limit`)
- `GET /api/events/:id` — Get single event
- `PUT /api/events/:id` — Update event details & media
- `DELETE /api/events/:id` — Delete event & its registrations
- `PATCH /api/events/:id/publish` — Publish or move event to Draft
- `PATCH /api/events/:id/close` — Close registrations or Cancel event
- `PUT /api/events/:id/landing-page` — Save visual landing page configuration
- `PUT /api/events/:id/registration-form` — Save dynamic registration form fields
- `PUT /api/events/:id/tickets` — Update `maxRegistrations` and free `ticketCategories`

### Participants (`/api/events/:id/registrations` — Protected + Ownership Verified)
- `GET /api/events/:id/registrations` — Search/filter/paginate participants & ticket stats
- `GET /api/events/:id/registrations/export` — Export filtered participants as CSV
- `GET /api/events/:id/registrations/:registrationId` — Inspect full registration details

### Uploads (`/api/uploads` — Protected)
- `POST /api/uploads/image` — Upload image asset for landing page sections/gallery

### Public Events (`/api/public`)
- `GET /api/public/events` — List published events from active organizations
- `GET /api/public/events/:slug` — Fetch public event landing page, tickets & remaining seats
- `POST /api/public/events/:slug/register` — Validate dynamic form, reserve seat atomically, send confirmation email
- `GET /api/public/registrations/:registrationId` — Fetch confirmation details by Registration ID

### Dashboard (`/api/dashboard` — Protected)
- `GET /api/dashboard/stats` — Organization metrics, upcoming/past events, 14-day chart data
- `GET /api/dashboard/recent-registrations` — Paginated/searchable registrations across org events

### Admin (`/api/admin`)
- `POST /api/admin/login` — Admin login
- `GET /api/admin/stats` — Platform-wide counts (`Admin`)
- `GET /api/admin/organizations` — List all organizations with event & registration counts (`Admin`)
- `PATCH /api/admin/organizations/:id/status` — Activate / deactivate organization (`Admin`)
- `GET /api/admin/events` — List all platform events (`Admin`)
- `DELETE /api/admin/events/:id` — Remove event from platform (`Admin`)

---

## 9. Installation Instructions

1. Ensure **Node.js (v18+)** and **MongoDB (v6+ / Atlas)** are installed and running.
2. Clone or open the `eventify` directory.
3. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
4. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

---

## 10. Environment Variables

Copy `.env.example` to `.env` in both `backend/` and `frontend/`.

### `backend/.env`
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/eventify
JWT_SECRET=replace_with_a_strong_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Optional in local dev (falls back to /uploads when omitted)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional in local dev (falls back to Nodemailer jsonTransport when omitted)
SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=Eventify <noreply@eventify.app>

# Default Admin Seed
ADMIN_NAME=Platform Admin
ADMIN_EMAIL=admin@eventify.app
ADMIN_PASSWORD=replace_with_a_strong_random_admin_password
```

### `frontend/.env`
```env
VITE_API_URL=http://localhost:5000/api
VITE_ASSET_URL=http://localhost:5000
```

---

## 11. How to Run Frontend

```bash
cd frontend
npm run dev
```
The React app runs at `http://localhost:5173`.

---

## 12. How to Run Backend

```bash
cd backend
npm run dev
```
The Express API runs at `http://localhost:5000` and seeds the configured Admin account on startup if it does not exist. Set a strong, unique `ADMIN_PASSWORD` in `backend/.env`.

---

## 13. Sign-in

- **Admin Portal (`/admin/login`)**: Use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `backend/.env`.
- **Organization Portal (`/register` or `/login`)**: Register a new organization directly from `/register` with your logo and details.

---

## 14. Completed Features

- Organization Registration, Login, Logout, Profile & Password Management
- Server-side JWT & Event Ownership Verification Middleware
- Organization Dashboard with live MongoDB statistics & Recharts visualization
- Event Creation, Editing, Deletion, Publishing, Closing, and Cancellation
- Visual Landing Page Builder (3 Templates, Theme/Color/Font/Button controls, Image uploads, 9 Sections with Add/Remove/Reorder/Toggle, Desktop & Mobile Live Preview)
- Dynamic Registration Form Builder (11 Default Presets, 9 Field Types, Custom Fields, Reordering, Live Preview, Frontend + Backend Validation)
- Free Ticket Categories with Registration Date Windows, Event Capacity & Atomic Overbooking Prevention
- Public Event Landing Page (`/event/:slug`), Registration Workflow & Confirmation Page
- Participant Search, Multi-filter, Detail Modal & CSV Export
- Platform Admin Console (Stats, Org Activation/Deactivation, Event Removal)

---

## 15. Pending Features

- Automated email verification link on organization signup (currently instant activation for streamlined onboarding)
- QR code generation on digital confirmation passes for physical check-in scanning

---

## 16. Known Issues

- When Cloudinary and SMTP environment variables are left blank in local development, uploaded images are stored on local disk in `backend/uploads/` and confirmation emails use Nodemailer's `jsonTransport` without delivering to external inboxes. Configure Cloudinary and SMTP credentials in `backend/.env` for production use.

---

## 17. Deployment Instructions

1. **Database**: Provision a MongoDB Atlas cluster and set `MONGODB_URI`.
2. **Backend (Render / Railway / Azure App Service)**:
   - Deploy `backend/` with `npm start`.
   - Configure all production environment variables (`JWT_SECRET`, `CLIENT_URL`, `CLOUDINARY_*`, `SMTP_*`).
3. **Frontend (Vercel / Netlify)**:
   - Deploy `frontend/` with build command `npm run build` and output directory `dist`.
   - Set `VITE_API_URL` and `VITE_ASSET_URL` to your deployed backend URL.
   - Configure SPA rewrite rules so all routes resolve to `index.html`.

---

## 18. Assumptions

- All event tickets on Eventify are free (`₹0 / $0`); no payment gateway integration is included by design.
- One confirmed registration is permitted per email address per event to prevent duplicate seat hoarding.
- Organizations created via registration default to `active` status and can be deactivated by an administrator at any time.
