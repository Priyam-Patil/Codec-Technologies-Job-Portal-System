# InsiderJobs — Full-Stack Job Portal

InsiderJobs is a full-stack job recruitment platform built using the MERN stack, featuring job discovery, online applications, resume parsing, skill-based job matching, dedicated candidate and recruiter dashboards, and secure admin moderation.

The platform connects job seekers with recruiters through a centralized, responsive recruitment system.

Developed as part of my **Full Stack Development Internship at Codec Technologies**.

## Live Demo

🌐 **Website:** [insiderjobs-codec-technologies.vercel.app](https://insiderjobs-codec-technologies.vercel.app/)

## Key Features

- **Job Search and Filtering** — Discover job opportunities based on categories, locations and relevant preferences.
- **Job Applications** — Explore job descriptions, requirements, salaries and apply for suitable positions.
- **Resume Parsing** — Extract relevant information and skills from uploaded PDF resumes.
- **Intelligent Job Matching** — Match candidate skills and resume information with relevant job opportunities.
- **Candidate Dashboard** — Manage profiles, resumes, bookmarked jobs and submitted applications.
- **Recruiter Dashboard** — Create, publish and manage job listings through a dedicated recruitment interface.
- **Applicant Management** — Review candidate applications and update recruitment status.
- **Interview Scheduling** — Manage candidate interviews and recruitment workflows.
- **Recruitment Analytics** — Monitor job postings, applications and recruitment activity.
- **Admin Moderation** — Secure, role-based administration and platform moderation.
- **Secure Authentication** — Clerk-based candidate authentication and JWT-based recruiter authentication.
- **Cloud Media Storage** — Manage resume uploads and media using Cloudinary.
- **Responsive Design** — Modern, user-friendly interface optimized for desktop, tablet and mobile devices.

## Tech Stack

| Category | Technologies |
| --- | --- |
| Frontend | React.js, Vite, JavaScript, HTML5, CSS3 |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | Clerk, JWT |
| Authorization | Role-Based Access Control |
| Resume Processing | PDF Parsing, Skill Extraction |
| Job Matching | Skill-Based Matching |
| Cloud Storage | Cloudinary |
| API Architecture | REST API |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System.git
cd Codec-Technologies-Job-Portal-System
```

### 2. Install dependencies

Install backend dependencies:

```bash
cd server
npm install
```

Install frontend dependencies:

```bash
cd ../client
npm install
```

### 3. Configure environment variables

Create a `server/.env` file and configure the required MongoDB, JWT, Clerk and Cloudinary credentials.

Create a `client/.env` file with the following configuration:

```env
VITE_BACKEND_URL=http://localhost:5000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

Keep private credentials secure and exclude environment files from version control.

### 4. Run the application

Start the backend from the `server` directory:

```bash
node server.js
```

Start the frontend from the `client` directory in a separate terminal:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser, or use the local URL displayed by Vite.

## Testing & Quality

- 27 hosted read-only browser checks passed.
- 47 local authenticated browser checks passed.
- 11 REST API compatibility checks passed.
- 6 frontend automated tests passed.
- 16 backend unit tests passed.
- 24 backend integration tests passed.
- Lint, syntax validation and production build checks passed.
- Authentication, authorization and recruitment workflows tested.

Hosted authenticated workflows and final production readiness remain subject to isolated staging verification.

## Deployment

The application follows a separated client-server architecture, with the React frontend communicating with the Express.js backend through REST APIs.

Vercel provides frontend hosting, MongoDB Atlas provides cloud database storage, and Cloudinary handles media uploads. The original backend deployment uses Render, while updated backend previews have been tested on Vercel.

A dedicated internship backend deployment and isolated staging database are being prepared for independent deployment and secure testing.

## Author

**Priyam Patil**

Full Stack Development Intern — Codec Technologies

[GitHub](https://github.com/Priyam-Patil)

---
