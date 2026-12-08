# JARIN Fitness Studio · Website

Public website (black and copper), the **Ask JARIN** chat assistant, and the Member portal at `/member`.
Staff use the separate **jarin-dashboard** project.

## How everything is connected

| Piece | Where | Notes |
|---|---|---|
| Website code | GitHub `rinu93/jarin-website` (branch `main`) | Public site, Ask JARIN chat, Member portal at `/member` |
| Dashboard code | GitHub `rinu93/jarin-dashboard` (branch `main`) | Employee Dashboard for Owner, Manager, Trainer, Receptionist |
| Hosting | Vercel projects `jarin-website` and `jarin-dashboard` | Every push to `main` builds and goes live automatically |
| Live addresses | https://jarin-website.vercel.app and https://jarin-dashboard.vercel.app | |
| Database and logins | Supabase project **JARIN GYM WEBSITE** (`yuvcjkdinbmjwfjwbxeb`) | Both sites use the same database and the same sign-in accounts |
| Owner sign-in | The owner's Gmail account, role **Owner** in Supabase | Managers and staff are invited from Team & logins |

Flow: edit code → push to GitHub `main` → Vercel builds → site live → the site reads and writes Supabase.
Shared files (`content.js`, `photos.js`, `loader.js`, `logomotion.js`, `brand.js`) and `public/photos/` are kept
identical in both repositories.

## Deploy on Vercel
1. Import this repository in Vercel. Framework preset: **Vite** (build `npm run build`, output `dist`).
2. Environment variables (Production + Preview):

| Name | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://yuvcjkdinbmjwfjwbxeb.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | the project's anon key (Supabase → Project Settings → API). Public by design. |
| `ANTHROPIC_API_KEY` | your Claude API key from console.anthropic.com. Enter it only in Vercel. |
| `CHAT_MODEL` *(optional)* | defaults to `claude-opus-5-5`. Set `claude-haiku-5-5` for a much cheaper assistant. |

3. Deploy. Without `ANTHROPIC_API_KEY` the assistant still works in guided mode (fixed answers + call-back form).

## Edit gym details
- **Owner and Manager, no code:** Employee Dashboard → **Website content** (plans, fees, benefits, extra services,
  opening hours, hero facts, terms), **Offers** (seasonal, student, special and referral offers with prices), and
  **Photos & logo** (background gym photos, logo animations). Changes appear on the website and in the chat within seconds.
- **In code:** address, contact, training styles, equipment and member-app features are in `site-config.js`.
  The JARIN logo motion is drawn in code (`logomotion.js`); optional logo clips live in `public/media/`.

## Where enquiries go
Free-trial form and chat leads are saved to the `enquiries` table with source *Website form* or *Chatbot*
(chat leads include the conversation) and appear in the Employee Dashboard → Enquiries.

## Local development
```bash
npm install
npm run dev
```
