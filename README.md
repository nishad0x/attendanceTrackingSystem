<p align="center">
  <img src="assets/cipherschools-logo.png" width="88" height="88" alt="CipherSchools Logo" />
</p>

<h1 align="center">CipherTrack</h1>

<p align="center">
  <strong>Multi-Campus Mentor Attendance Governance &amp; Reconciliation Platform</strong><br>
  Zero-dependency operational desk engineered with an <a href="https://www.apple.com/in/">Apple India</a> design system for CipherSchools campus coordinators.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Architecture-Zero--Build%20ES6%2B-1d1d1f?style=flat-square" alt="Architecture" />
  <img src="https://img.shields.io/badge/Design%20System-Apple%20India%20%26%20HIG-000000?style=flat-square&logo=apple" alt="Apple Design" />
  <img src="https://img.shields.io/badge/Campuses-4%20Partner%20Universities-0071e3?style=flat-square" alt="Campuses" />
  <img src="https://img.shields.io/badge/Cutoff-09%3A30%20AM%20IST-f56300?style=flat-square" alt="Cutoff" />
  <img src="https://img.shields.io/badge/State-localStorage%20Persisted-248a3d?style=flat-square" alt="State" />
</p>

---

<p align="center">
  <img src="assets/screenshots/01-dashboard.png" width="96%" alt="CipherTrack Accountability Dashboard" />
</p>

---

## Problem Statement

CipherSchools deploys cohorts of 20 technical mentors to partner university campuses where academic blocks and computer labs do not operate centralized biometric hardware:

* **Non-Biometric Attendance**: Daily sign-ins rely on physical lab registers and manual CSV/spreadsheet uploads.
* **Class Punctuality Cutoff (`09:30 AM IST`)**: Mentors must check in before scheduled morning sessions (`09:30 AM`) and log shift-end exits (`05:00 PM`).
* **Financial & Audit Ambiguity**: Missing check-outs or unlogged arrivals create unreconciled hours, billing risk in INR (`₹`), and university sign-off delays.

---

## Partner Campus Matrix

Switching campuses re-hydrates independent 20-mentor cohorts, classroom blocks, operational leads, SLA targets, hourly INR billing rates, and audit states:

<div align="center">

| University Partner | Code | Location | Ops Lead | SLA Target | Default Rate |
| :--- | :---: | :--- | :--- | :---: | :---: |
| <img src="assets/lpu-logo.svg" height="24" alt="LPU" /> **Lovely Professional University** | `LPU` | Phagwara, Punjab | Naveen Kumar | `85%` | `₹850/hr` |
| <img src="assets/cu-logo.png" height="24" alt="CU" /> **Chandigarh University** | `CU` | Mohali, Punjab | Raghavendra Menon | `88%` | `₹900/hr` |
| <img src="assets/chitkara-logo.svg" height="24" alt="Chitkara" /> **Chitkara University** | `Chitkara` | Rajpura, Punjab | Simran Kaur Gill | `85%` | `₹825/hr` |
| <img src="assets/thapar-logo.svg" height="24" alt="Thapar" /> **Thapar Institute of Engg &amp; Tech** | `Thapar` | Patiala, Punjab | Vikrant Bedi | `90%` | `₹950/hr` |

</div>

---

## System Architecture

```mermaid
flowchart LR
    A["CSV / TSV Import & Manual Entry"] --> B["State Engine (localStorage)"]
    C["Time & Punctuality Evaluator"] --> B
    B --> D["Accountability Telemetry & Activity Rings"]
    B --> E["Timetable Matching & Reconciliation"]
    B --> F["Automated Rule Engine & WhatsApp Sync"]
    B --> G["Intelligence, 7-Day SLA & INR Billing"]
    E --> H["Immutable Coordinator Audit Trail"]
    H --> I["Printable / Locked University Audit Report"]
```

### Repository Layout

| Path | Responsibility |
| :--- | :--- |
| [`index.html`](index.html) | Application shell, pre-paint theme bootstrapper, semantic views, inspector drawer, and modals |
| [`styles.css`](styles.css) | Apple India / HIG design tokens, Light & OLED Dark palettes, mobile card-list media queries, `@media print` |
| [`js/mockData.js`](js/mockData.js) | Campus profiles, 20-mentor dataset generators, 12h/24h time parser, duration & INR formatters |
| [`js/app.js`](js/app.js) | `localStorage` state (`ciphertrack_apple_platform_v4`), CSV parser, SVG charts, bulk dock, Spotlight (`⌘K`) |
| [`assets/`](assets/) | Partner university logos (`lpu-logo.svg`, `cu-logo.png`, `chitkara-logo.svg`, `thapar-logo.svg`) & UI captures |

---

## Core Modules & Visual Showcase

### 1. Accountability Telemetry, Dark Mode & Responsive Mobile UI
* **Triple Concentric Telemetry Rings**: Live SVG rings computing Verified Shift %, Pre-09:30 Punctuality %, and Exit Integrity %.
* **Inspector Drawer & Bulk Dock**: Row-click opens a slide-over shift inspector; multi-select surfaces a floating action dock (`Reconcile Selected`, `Send WhatsApp Nudge`, `Mark Approved Leave`).
* **Spotlight (`⌘K` / `Ctrl+K`)**: Keyboard-first command palette to jump to any mentor, switch campuses, or launch imports/audits.
* **Adaptive Mobile Experience (`<= 700px`)**: Converts wide multi-column tables into 2-column Apple inset cards (`.mobile-card-table`) and modals into bottom-anchored sheets with `overflow-x: clip`.

<p align="center">
  <img src="assets/screenshots/07-dark-mode.png" width="96%" alt="CipherTrack Dark Mode" />
</p>

<p align="center">
  <img src="assets/screenshots/08-mobile-responsive.png" width="96%" alt="CipherTrack Responsive Mobile Views" />
</p>

---

### 2. Daily Attendance Reconciliation & Audit Trail
* **Timetable Auto-Pairing**: Resolves incomplete morning/evening punches against the standard `09:15 AM – 05:00 PM` timetable or custom overrides.
* **Immutable Audit Log**: Every manual edit, CSV batch import, bulk reconciliation, and audit lock records actor, method, delta, and timestamp with one-click CSV export.

<p align="center">
  <img src="assets/screenshots/02-reconciliation.png" width="96%" alt="Reconciliation Desk" />
</p>

---

### 3. Automated Dispatch Engine & iOS WhatsApp Simulator
* **Persistent Rule Switches**: Independent toggles (`ruleToggle1`–`3`) governing `09:15 AM Pre-Class Alert`, `04:45 PM Exit Safeguard`, and dynamic `09:40 AM Lead Digest`.
* **Two-Way Reply Sync**: Interactive iPhone 16 Pro frame with quick-reply chips and **Sync Punch** to apply mentor confirmations straight to the attendance matrix.

<p align="center">
  <img src="assets/screenshots/03-reminders-whatsapp.png" width="96%" alt="Automated Reminders & WhatsApp Simulator" />
</p>

---

### 4. Intelligence, 7-Day SLA Trends & INR (`₹`) Exposure
* **Live Computed Charts**: Arrival bucket histogram and 7-day SVG trajectory chart recompute immediately on every punch mutation.
* **Billing Assurance**: Configurable hourly rate (`₹/hr`) separates protected stipend billing from unreconciled exposure, alongside dynamic root-cause categorization and a cross-campus comparison table.

<p align="center">
  <img src="assets/screenshots/06-intelligence-trends.png" width="96%" alt="Campus Intelligence & SLA Trends" />
</p>

---

### 5. Exception Desk & Printable Governance Audit
* **Exception Registry**: Multi-facet filtering across Late Arrivals (`> 09:30 AM`), Missing Check-Outs, Missing Check-Ins, Under-Hours (`< 7.5h`), and Absent mentors.
* **Formal University Sign-Off**: Printable audit document (`@media print` isolated) with campus lock stamping and dean signature blocks.

<p align="center">
  <img src="assets/screenshots/05-university-audit-report.png" width="96%" alt="Official University Audit Report" />
</p>

---

## CSV Ingestion Specification

Upload `.csv`, `.tsv`, or `.txt` files directly in **Import Sheet**. Headers are matched case-insensitively and normalized automatically:

```csv
Mentor_ID,Mentor_Name,Department,Scheduled_Class,Check_In,Check_Out,Classroom
MTR-101,Dr. Aarav Sharma,Data Science & AI,09:30 AM,09:05 AM,05:15 PM,"Block 34, AI Lab 301"
MTR-102,Priya Nair,Full Stack Web,09:30 AM,09:12 AM,--:--,"Block 34, Web Lab 402"
```

* **Accepted Time Formats**: `09:15 AM`, `05:15 PM`, or 24-hour `17:15` (use `--:--` or empty string for missing punches).
* **Preview & Diff**: Displays row-level sync actions (`Updates Punch`, `New Mentor`, `Unchanged`) prior to committing.

---

## Local Development & Verification

Zero build step required—serve directly over HTTP:

```bash
# Python
python -m http.server 3000

# Node.js
npx serve .
```

Open `http://localhost:3000`. Supported URL query parameters for deep-linking and testing:

| Parameter | Values | Effect |
| :--- | :--- | :--- |
| `tab` | `tab-dashboard`, `tab-reconciliation`, `tab-reminders`, `tab-exceptions`, `tab-analysis` | Opens specified workspace tab |
| `modal` | `excel`, `audit`, `reconcile`, `spotlight` | Opens target modal on boot |
| `theme` | `light`, `dark` | Overrides initial appearance |

### Syntax Verification

```bash
node --check js/mockData.js && node --check js/app.js
```

---

<p align="center">
  <sub>Maintained by the CipherSchools EdTech Operations &amp; Campus Engineering Team.</sub>
</p>
