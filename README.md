# InsiderJobs — Job Portal System

A modern, full-stack recruitment platform built using the MERN stack, featuring advanced job discovery, resume parsing, intelligent job matching, candidate and recruiter dashboards, application tracking, interview management and recruitment analytics.

Developed as part of my **Full Stack Development Internship at Codec Technologies**.

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Clerk](https://img.shields.io/badge/Clerk-6C47FF?style=flat-square&logo=clerk&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-000000?style=flat-square&logo=render&logoColor=white)

## Live Demo

| **Resource** | **Link** |
|---|---|
| Live Website | [Explore InsiderJobs](https://insiderjobs-codec-technologies.vercel.app/) |
| Production API | [Backend Health Status](https://codec-technologies-job-portal-system.onrender.com/health) |
| GitHub Repository | [Source Code](https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System) |
| Enhanced Release | [Development and Staging Branch](https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System/tree/codex/insiderjobs-publication-20261210) |

> Visitors can explore available jobs, search for opportunities and view detailed job descriptions without signing in. Candidate functionality is accessible through Clerk authentication, while employers can access recruitment tools through Recruiter Login.

> The backend is hosted on Render's free tier. Initial requests may take longer after a period of inactivity.

## Project Overview

InsiderJobs is a comprehensive recruitment and job discovery platform designed to connect job seekers with employers through a centralized digital recruitment ecosystem.

The platform simplifies the recruitment process by enabling candidates to discover relevant opportunities, manage professional profiles, upload resumes and track applications. Recruiters can publish job openings, review applicants, manage interviews and monitor recruitment performance.

InsiderJobs combines modern web development, automated resume analysis, explainable skill-based job matching and secure role-based access to deliver a structured recruitment experience.

## Key Features

### Public Job Portal

- Modern, responsive and user-friendly interface.
- Dynamic job listings retrieved from MongoDB.
- Job search by title and location.
- Category-based job filtering.
- Salary and experience-based filtering.
- Job type and work mode filtering.
- Structured pagination.
- Detailed job descriptions and eligibility requirements.
- Company information and job locations.
- Responsive layouts across desktop, tablet and mobile devices.
- Loading indicators and graceful API error handling.
- Automatic recovery from temporary backend connectivity failures.

### Candidate Dashboard

- Secure candidate authentication using Clerk.
- Personalized candidate profiles.
- Professional information and profile management.
- Skills and professional links.
- Resume upload and management.
- Saved job opportunities.
- Online job applications.
- Application history.
- Application status tracking.
- Personalized skill-based job matching.
- Resume improvement suggestions.

### Resume Parsing and Analysis

InsiderJobs includes automated resume processing to help candidates understand how their professional skills align with available job opportunities.

Resume processing includes:

- PDF resume uploads.
- Secure cloud-based resume storage using Cloudinary.
- PDF text extraction using PDF.js.
- Recognition of relevant professional and technical skills.
- Resume-based skill identification.
- Resume improvement suggestions.
- File type and upload validation.
- Profile-based skill fallback when resume text cannot be extracted.

Resume analysis assists candidates in improving their profiles and identifying relevant opportunities.

### Intelligent Job Matching

The platform uses an explainable skill-overlap matching mechanism to compare candidate skills with job requirements.

Matching functionality includes:

- Candidate skill extraction.
- Comparison against required job skills.
- Skill-based compatibility scores.
- Identification of matching skills.
- Identification of missing skills.
- Personalized job recommendations.
- Profile-based matching when resume extraction is unavailable.

Matching scores are heuristic compatibility indicators rather than hiring probabilities. The system does not use a trained machine-learning model or automatically make recruitment decisions.

### Recruiter Dashboard

InsiderJobs provides a dedicated employer workspace for managing recruitment activities.

Recruiter functionality includes:

- Recruiter registration and authentication.
- Secure employer dashboard.
- Job creation and publication.
- Editing existing job listings.
- Job visibility management.
- Applicant management.
- Candidate application review.
- Resume review.
- Application status updates.
- Interview management.
- Recruitment analytics.
- Ownership-based access to recruitment records.

Recruiters can manage their own job postings and associated applicants through a centralized dashboard.

### Application and Interview Management

The recruitment workflow supports structured application processing and interview management.

- Candidate job applications.
- Application history and status tracking.
- Recruiter-side applicant review.
- Application status management.
- Interview scheduling and management.
- Candidate-specific recruitment records.
- Ownership and authorization checks.

### Recruitment Analytics

The recruiter dashboard provides database-driven insights into recruitment activities.

- Job posting statistics.
- Applicant statistics.
- Application status distribution.
- Recruitment activity monitoring.
- Interview-related insights.
- Dashboard summaries.

Analytics are derived from application data rather than hardcoded demonstration statistics.

### Admin Moderation — Enhanced Release

The enhanced release introduces administrative moderation functionality for managing platform activity.

- Protected administrator access.
- Job listing moderation.
- Report management.
- Inappropriate job listing review.
- Account suspension and restoration.
- Role-based administrative authorization.
- Server-side moderation safeguards.

Administrative functionality is implemented in the separate enhanced release branch. It has undergone local verification but has not been promoted to the existing production website.

### Recruiter Account Recovery — Enhanced Release

The enhanced release also includes a secure recruiter password recovery workflow.

- Email-based password reset requests.
- Expiring password reset tokens.
- Hashed token storage.
- Single-use reset tokens.
- Request cooldown controls.
- Generic responses to prevent account enumeration.
- Session revocation following password reset.
- Configurable Resend email integration.

Hosted email delivery requires a verified sender configuration and separate delivery testing.

## Enhanced Staging Release

A separate staging environment was developed to validate additional functionality and interface improvements without modifying the existing production application.

The enhanced release includes:

- Refined premium user interface.
- Complementary teal and coral color palette.
- Improved visual hierarchy and typography.
- Consistent cards, forms and dashboard components.
- Responsive layout improvements.
- Administrative moderation.
- Recruiter account recovery.
- Additional API validation.
- Dependency security updates.
- Expanded automated and integration testing.
- An isolated catalogue of 25 fictional job opportunities.

### Staging Job Catalogue

The staging catalogue contains 25 sample jobs covering 18 professional categories across eight locations.

The catalogue is designed to demonstrate diverse recruitment opportunities rather than limiting the platform to a single industry.

All sample job records are fictional and intended for development, demonstration and testing purposes.

### Staging Isolation

- Separate MongoDB staging database.
- Restricted database credentials.
- Dedicated Render staging backend.
- Separate Vercel frontend Preview.
- Verified TLS database connectivity.
- Database identity and permission validation.
- Guarded and idempotent sample-data insertion.
- Protection against modifications to existing production records.
- Restricted Cloudinary uploads and resume links.
- Separate Clerk development configuration.

| **Environment** | **Resource** |
|---|---|
| Production Website | [InsiderJobs](https://insiderjobs-codec-technologies.vercel.app/) |
| Staging Frontend | [Enhanced Preview](https://codec-technologies-job-git-acbd03-patilpriyam03-6348s-projects.vercel.app) |
| Staging Backend | [Render Staging API](https://insiderjobs-staging-api.onrender.com/health) |
| Enhanced Source Code | [Publication Branch](https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System/tree/codex/insiderjobs-publication-20261210) |

The staging frontend may require authorized Vercel access. The existing production application remains independently deployed and unchanged.

## Technology Stack

| **Layer** | **Technologies** |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Routing | React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Candidate Authentication | Clerk |
| Recruiter Authentication | JWT, bcrypt |
| Resume Storage | Cloudinary |
| Resume Parsing | PDF.js |
| Job Matching | Skill-based matching algorithms |
| Email Service | Resend — Enhanced Release |
| API Communication | REST APIs, Axios |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Testing | Automated unit, integration and Playwright browser tests |
| Version Control | Git, GitHub |

## System Architecture

```text
               Candidates / Recruiters
                         |
                         v
               React.js + Tailwind CSS
                         |
                         v
                 Vercel Frontend
                         |
                         v
                   REST API Layer
                         |
                         v
                Node.js + Express.js
                    Render Backend
                         |
       +-----------------+-----------------+
       |                 |                 |
       v                 v                 v
 MongoDB Atlas         Clerk          Cloudinary
       |                                   |
       |                                   v
       |                              PDF Resumes
       |                                   |
       |                                   v
       |                            PDF.js Extraction
       |                                   |
       +-----------------+-----------------+
                         |
                         v
              Skill-Based Job Matching
                         |
                         v
              Recruitment and Analytics
```

The application follows a full-stack MERN architecture with independently deployed frontend and backend services, protected REST APIs and cloud-based integrations.

The enhanced staging release additionally supports administrative moderation and configurable Resend email integration.

## Security and Reliability

- Clerk-based candidate authentication.
- JWT-based recruiter authentication.
- Secure password hashing using bcrypt.
- Protected application routes.
- Server-side authorization.
- Role-based access controls.
- Recruiter resource ownership validation.
- Candidate application ownership validation.
- Input and request validation.
- Resume file validation.
- Environment-based secret management.
- Controlled cross-origin resource sharing.
- Privacy-conscious error handling.
- Dependency security auditing.
- Isolated staging infrastructure.
- Verified TLS database connectivity in staging.
- Secure password recovery controls in the enhanced release.

### Backend Recovery and Reliability

InsiderJobs implements a bounded recovery mechanism to handle temporary backend unavailability.

- Maximum of five public job-fetch attempts.
- Request timeout and retry backoff.
- Persistent loading feedback.
- Clear error messages after retry exhaustion.
- Manual retry support.
- No automatic retries for data-changing requests.
- No substitution of failed requests with mock job listings.
- No misleading zero-job count during pending requests.

This improves reliability when free-tier hosting services require additional initialization time.

## Getting Started

### Prerequisites

- Node.js 24 or later, subject to package engine requirements.
- npm.
- MongoDB Atlas account.
- Clerk account.
- Cloudinary account for resume storage.
- Resend account for optional enhanced-release email functionality.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System.git

cd Codec-Technologies-Job-Portal-System
```

To explore the enhanced release:

```bash
git checkout codex/insiderjobs-publication-20261210
```

### 2. Install Dependencies

Install backend dependencies:

```bash
npm ci --prefix server
```

Install frontend dependencies:

```bash
npm ci --prefix client
```

### 3. Configure Environment Variables

Create the required local environment files using authorized credentials and the configuration documentation for the selected branch.

#### Backend Environment Variables

Create `server/.env` for a new local installation.

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_uri
JWT_SECRET=your_secure_jwt_secret

CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_WEBHOOK_SECRET=your_clerk_webhook_secret

CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_SECRET_KEY=your_cloudinary_secret_key

ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5175
```

Optional enhanced-release email configuration:

```env
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=your_authorized_sender
RECRUITER_RESET_ORIGIN=http://localhost:5173
```

#### Frontend Environment Variables

Create `client/.env`.

```env
VITE_BACKEND_URL=http://localhost:5000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

Never commit actual credentials, private API keys, database connection strings or environment files to GitHub.

Use separate credentials for development, staging and production environments.

### 4. Start the Backend

```bash
cd server
node server.js
```

### 5. Start the Frontend

Open a separate terminal from the project root:

```bash
cd client
npm run dev
```

### Alternative Combined Development Mode

The release also provides a combined local development command:

```bash
cd server
npm run dev:local:all
```

### Local Application URLs

| **Service** | **URL** |
|---|---|
| Frontend — Standard Vite Mode | [http://localhost:5173](http://localhost:5173/) |
| Frontend — Combined Local Mode | [http://127.0.0.1:5175](http://127.0.0.1:5175/) |
| Backend API | [http://localhost:5000](http://localhost:5000/) |
| API Health | [http://localhost:5000/health](http://localhost:5000/health) |

### Production Build

```bash
cd client
npm run build
```

The generated frontend production build is available in the `client/dist` directory.

## Testing and Quality Assurance

InsiderJobs underwent automated, integration, browser and security verification across its production recovery release and enhanced staging release.

### Production Verification

| **Verification** | **Result** |
|---|---|
| Production browser checks | 26 passed |
| Controlled deployed-UI recovery checks | 4 passed |
| Exact release-source frontend tests | 8 passed |
| Frontend lint | Passed |
| Production build | Passed |
| Public job catalogue | 14 verified jobs |
| Production-only frontend dependency audit | 0 reported vulnerabilities |

Production browser verification covered desktop and mobile layouts, job discovery, search, filtering, pagination, job details and temporary backend recovery.

### Enhanced Release Verification

| **Verification** | **Result** |
|---|---|
| Frontend automated tests | 9 passed |
| Backend unit tests | 20 passed |
| API integration tests | 35 passed |
| Additional Render staging guard tests | 8 passed |
| Express API route inventory | 38 endpoints |
| Hosted API route probes | 38 exercised |
| Frontend lint and build | Passed |
| Frontend and backend dependency audits | 0 reported vulnerabilities at review |
| Staging database connectivity | Passed |
| Restricted staging database role | Verified |
| Staging sample job insertion | 25 jobs |
| Hosted sample catalogue verification | 25 jobs verified |
| Render staging deployment | Successful |
| Vercel frontend Preview build | Successful |

Hosted API probes included public requests, unauthorized access checks, invalid-input rejection, signature validation and intentional staging restrictions.

Anonymous access denials are authorization checks and do not constitute successful authenticated workflow verification.

Authenticated candidate, recruiter and administrator acceptance testing remains a separate verification requirement.

### Run Frontend Verification

```bash
cd client
npm test
npm run lint
npm run build
```

### Verification Documentation

Detailed release verification and implementation records are maintained in the repository.

- [Production Release Consolidation](docs/FINAL_RELEASE_CONSOLIDATION_2026-12-10.md)
- [Complete API Endpoint Audit](https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System/blob/codex/insiderjobs-publication-20261210/docs/COMPLETE_API_ENDPOINT_AUDIT_2026-12-10.md)
- [Internship Compliance Report](https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System/blob/codex/insiderjobs-publication-20261210/docs/INTERNSHIP_COMPLIANCE_2026-12-10.md)
- [Final Release Readiness Report](https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System/blob/codex/insiderjobs-publication-20261210/docs/FINAL_RELEASE_READINESS_2026-12-10.md)

## Deployment

InsiderJobs uses a distributed cloud deployment architecture.

| **Component** | **Platform** |
|---|---|
| React Frontend | Vercel |
| Express Backend | Render |
| Cloud Database | MongoDB Atlas |
| Candidate Authentication | Clerk |
| Resume Storage | Cloudinary |
| Optional Email Integration | Resend |

Deployment includes:

- Optimized React production build.
- Independently hosted Express REST API.
- Cloud-based MongoDB database.
- Environment-based configuration.
- Secure authentication integrations.
- Backend health monitoring.
- Controlled frontend-backend communication.
- Separate staging and production environments.

**Live Application:** [https://insiderjobs-codec-technologies.vercel.app/](https://insiderjobs-codec-technologies.vercel.app/)

## Internship Requirement Coverage

The project was developed in accordance with the Job Portal System task under the Codec Technologies Full Stack Development Internship.

| **Requirement** | **Implementation** | **Status** |
|---|---|---|
| MERN Stack | MongoDB, Express.js, React.js and Node.js | Implemented |
| Job Listings | Dynamic job discovery, search, filters and pagination | Implemented |
| Job Applications | Candidate applications and status tracking | Implemented |
| Resume Parsing | PDF text extraction and skill identification | Implemented |
| Job Matching | Explainable skill-based compatibility matching | Implemented |
| Candidate Dashboard | Profiles, saved jobs, resumes and applications | Implemented |
| Employer Dashboard | Job management, applicants and recruitment analytics | Implemented |
| Admin Moderation | Job moderation, reports and account controls | Enhanced release |
| LinkedIn Profile Import | Advanced external API integration | Future enhancement |

Core candidate and recruiter functionality is implemented in source. Administrative moderation is available in the enhanced release branch rather than the existing production deployment.

The matching system uses deterministic skill-based analysis instead of a trained AI model. LinkedIn API integration remains an optional future enhancement.

## Current Limitations

- Render free-tier services may experience initialization delays following inactivity.
- Hosted authenticated workflow acceptance remains incomplete.
- Administrative moderation has not been promoted to production.
- Cloudinary uploads and recruiter self-registration are intentionally restricted in the isolated staging environment.
- Google OAuth and live Clerk webhook delivery require separate verification.
- Recruiter password recovery email delivery requires an authorized sender configuration.
- LinkedIn profile import is not currently implemented.
- Two development-only dependency advisories remain documented for the existing production release; dependency updates were verified separately in the enhanced release.

The enhanced release is maintained independently to preserve the stability of the existing production application.

## Future Enhancements

- LinkedIn API-based professional profile import.
- Advanced semantic resume and job matching.
- AI-assisted resume improvement recommendations.
- Enhanced candidate recommendation systems.
- Automated recruitment notifications.
- Real-time recruiter and candidate communication.
- Advanced recruitment analytics and reporting.
- Expanded administrative moderation.
- Interview preparation and assessment integrations.
- Further accessibility and performance optimization.

## Learning Outcomes

Through this project, I gained practical experience in:

- Developing and deploying full-stack MERN applications.
- Designing and integrating RESTful APIs.
- Implementing candidate and recruiter authentication.
- Building role-based authorization systems.
- Developing job discovery and recruitment workflows.
- Implementing PDF resume parsing and skill extraction.
- Designing explainable job matching algorithms.
- Managing cloud databases and file storage.
- Developing responsive and accessible user interfaces.
- Building recruitment dashboards and analytics.
- Implementing secure account recovery workflows.
- Performing automated, integration and browser testing.
- Conducting dependency security verification.
- Troubleshooting cloud deployment and database connectivity.
- Maintaining isolated staging and production environments.
- Managing Git branches, release workflows and cloud deployments.

## Developer

**Priyam Patil**

Full Stack Development Intern — Codec Technologies

- GitHub: [Priyam-Patil](https://github.com/Priyam-Patil)
- Project: [InsiderJobs](https://insiderjobs-codec-technologies.vercel.app/)
- Repository: [Codec Technologies — Job Portal System](https://github.com/Priyam-Patil/Codec-Technologies-Job-Portal-System)

---

**InsiderJobs — Discover opportunities. Connect talent. Build careers.**

Designed & Developed by Priyam Patil.

