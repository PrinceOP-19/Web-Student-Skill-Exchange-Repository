# Student Skill Exchange Programme

> **Peer-led video tutorials, structured PDF notes, and instant WhatsApp AI doubt resolution for college learners**  
> **Lovely Professional University** • School of Computer Science & Engineering • **INT335: Design Thinking (2026–27)**  
> **Faculty Mentor:** Kamalpreet Kaur Bagral

---

## Project Team
| Member | Registration No. | Role |
|---|---|---|
| Reddipalli Nikhil Eeswar | 12504692 | Team Lead & Documentation |
| Swapnil Pandey | 12507409 | User Research |
| Piyush Kumar | 12513874 | UI/UX Designer |
| Prince Ramesh Yadav | 12513601 | Testing |
| Amit Shukla | 12510758 | Tech Lead |
| Pratik Mahapatra | 12514948 | Team Supporter |

---

## Key Features Implemented
- **Best-in-Class Navigation & Micro-Animations:** Sticky scroll-spy navbar, `Ctrl+K` quick command/search palette, dark/light theme toggle, smooth reveal animations, and mobile drawer.
- **Tri-Modal Skill Exchange Hub:** Filterable by Semester, Course Code, and Unit, with a synchronized 3-slot workspace:
  1. **Tutorial Video Hub:** Interactive chapter timestamps, playback speed (`1x`–`2x`), and clarity upvotes (`Rv`).
  2. **Notes PDF Slot:** Structured revision points, formulas, AI transcript summary, and downloadable study sheets (`Dp`).
  3. **WhatsApp Bridge & AI Doubt Bot:** Instant AI doubt matching with exact video timestamps & formula hints (`Aw`).
- **Interactive PRS Calculator:** Live explorer for `PRS = 0.4·Rv + 0.3·Dp + 0.3·Aw`.
- **Website → WhatsApp Live Alert Connector:** Supports Direct `wa.me` links (zero setup), CallMeBot free personal alerts, or the included Node.js WhatsApp Cloud API bot (`whatsapp-bot/`).

---

## Hosting Online via GitHub Pages
1. Create a new public repository on GitHub (e.g., `student-skill-exchange`).
2. Upload all files from this folder (or push via `git push origin main`).
3. Go to **Settings → Pages** in your GitHub repository:
   - Under **Build and deployment**, set **Source** to **GitHub Actions** (or **Deploy from a branch** → `main` / `/ (root)`).
4. Your shareable live link will be available at:  
   `https://<your-github-username>.github.io/student-skill-exchange/`

---

## Connecting Real 24/7 WhatsApp AI Bot & Alerts
- **Quick Personal Alerts (No Backend Needed):** In the website's **WhatsApp Bot** section, choose **Direct wa.me** or **CallMeBot** and save your phone number.
- **Full 2-Way WhatsApp AI Bot (`whatsapp-bot/`):**
  1. Deploy the `whatsapp-bot/` folder to Render, Railway, or any Node.js host.
  2. Set environment variables from `whatsapp-bot/.env.example` (`WHATSAPP_TOKEN`, `PHONE_NUMBER_ID`, `VERIFY_TOKEN`, optional `GEMINI_API_KEY`).
  3. Paste your deployed `https://<bot-url>/api/notify` into the website's **Bot Webhook Endpoint URL** field.
