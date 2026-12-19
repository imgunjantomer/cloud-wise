# CloudWise — Service-Model & Cost Advisor

## 1. Project Overview
- **Project Name:** CloudWise
- **Name & Roll No:** Gunjan Tomer & `2500320100517`
- **Problem Chosen:** Problem 2 — CloudWise
- **Summary:** Web app recommending cloud service/deployment models, comparing monthly costs, and simulating 24-hour elasticity.

## 2. System Parameters
Set in `src/app/lib/config.ts`:
- Target utilisation: `70%` per instance
- Minimum instances: `1` at every hour
- Scale-up delay: `1 hour`
- ABES Cloud rate card: IaaS Small (₹4/hr, 100 req/s), Medium (₹8/hr, 200 req/s), Large (₹16/hr, 400 req/s), Reserved (40% off, 720 hrs), PaaS (₹6/hr, 150 req/s), SaaS (₹150/user/mo), On-prem (₹2,40,000/36 mo + ₹3,000/mo), Storage (₹2/GB-mo), Data transfer out (₹5/GB).

## 3. Technical Architecture
- **Frontend:** Next.js (App Router, Tailwind CSS, Recharts) on **Vercel** (PaaS / serverless hosting)
- **Backend API:** Next.js API Routes (`/api/estimate`, `/api/scenarios`, `/health`) on **Vercel Serverless Functions** (PaaS / serverless)
- **Database:** **Neon Postgres** (Serverless DBaaS / PaaS) storing saved scenarios in JSONB
- **Object Storage:** Not required
- **Code:** GitHub (public repository)

## 4. Proof of Zero Cost
- **Vercel Hobby** (free tier), **Neon Free** (free tier, 1 GB storage), **GitHub Free** (public repo).
- Confirming: No credit/debit card was entered and no paid plan was started.

## 5. Scaling to 800 Users
If 800 students access CloudWise simultaneously, the **Neon Postgres cold-start / connection pool** would likely bottleneck first, followed by serverless function concurrency limits. With Vercel's serverless auto-scaling and Neon's pooled connection string (`-pooler`), compute scales horizontally on demand without manual VM provisioning.

## 6. Setup and API
- Local setup: `npm install`, add `DATABASE_URL` to `.env.local`, run `npm run dev`.
- Environment variable (`.env.example`): `DATABASE_URL`
- Endpoints:
  - `GET /health` — returns roll number, problem number, and git commit SHA
  - `POST /api/estimate` — calculates recommendation, monthly cost breakdown, and 24-hour elasticity
  - `GET /api/scenarios` — lists saved scenarios
  - `POST /api/scenarios` — saves a scenario to Neon Postgres

## 7. Important Links
- Live Demo: `https://cloud-wise-murex.vercel.app`
- Health Endpoint: `https://cloud-wise-mhhwk9axk-gunjan-2c95.vercel.app/health`
- GitHub Repo: `https://github.com/imgunjantomer/cloudwise`
- Demo Link: `https://drive.google.com/file/d/1IfVukRR5R3reDgf6sSiZes2RTNQwUdkX/view?usp=drivesdk`

## 8. Declaration
This is my own individual work completed within the 48-hour hackathon window. AI tools (Gemini) were used for boilerplate code generation, debugging, and documentation assistance.