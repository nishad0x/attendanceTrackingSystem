<p align="center">
  <img src="assets/cipherschools-logo.png" width="92" height="92" alt="CipherSchools Logo" />
</p>

<h1 align="center">CipherTrack</h1>

<p align="center">
  <strong>EdTech Mentor Attendance Governance &amp; Campus Telemetry Platform</strong><br>
  Engineered with an <a href="https://www.apple.com/in/">Apple India</a> design aesthetic for CipherSchools Operational Coordinators across Indian partner universities.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Design-Apple%20India%20%26%20HIG-000000?style=flat-square&logo=apple" alt="Apple Design" />
  <img src="https://img.shields.io/badge/Campuses-4%20Partner%20Universities-0071e3?style=flat-square" alt="Campuses" />
  <img src="https://img.shields.io/badge/Punctuality_Rule-Before%2009%3A30%20AM%20IST-f56300?style=flat-square" alt="Punctuality Rule" />
  <img src="https://img.shields.io/badge/Billing_Engine-Live%20INR%20(%E2%82%B9)-248a3d?style=flat-square" alt="Billing Engine" />
  <img src="https://img.shields.io/badge/Zero_Dependencies-Vanilla%20JS%20%26%20CSS3-1d1d1f?style=flat-square" alt="Tech Stack" />
</p>

---

<p align="center">
  <img src="assets/screenshots/01-dashboard.png" width="96%" alt="CipherTrack Accountability Dashboard" />
</p>

---

## Executive Overview

CipherSchools deploys technical mentor cohorts across partner university campuses where lecture halls and labs do not rely on biometric attendance hardware:

* **09:30 AM IST Cutoff**: Mentors must arrive inside assigned labs before `09:30 AM` and log evening sign-out at `05:00 PM`.
* **Multi-Campus Operations**: Switch seamlessly between **LPU**, **Chandigarh University**, **Chitkara University**, and **Thapar Institute**—each with independent 20-mentor cohorts, classrooms, leads, and `localStorage` persistence.
* **Real CSV/TSV Roster Ingestion**: Drag-and-drop real university attendance spreadsheets with change diffs (`Updates Punch` / `New Mentor`), or log manual entries.
* **Financial Assurance (`₹`)**: Real-time billing exposure and stipend protection calculated dynamically in INR.

---

## Partner Campus Deployments

<div align="center">

| Lovely Professional University | Chandigarh University | Chitkara University | Thapar Institute |
| :---: | :---: | :---: | :---: |
| <img src="assets/lpu-logo.svg" height="36" alt="LPU Logo" /> | <img src="assets/cu-logo.png" height="36" alt="CU Logo" /> | <img src="assets/chitkara-logo.svg" height="36" alt="Chitkara Logo" /> | <img src="assets/thapar-logo.svg" height="36" alt="Thapar Logo" /> |
| **LPU Phagwara** | **CU Mohali** | **Chitkara Rajpura** | **TIET Patiala** |

</div>

---

## Core Capabilities & Platform Previews

### 1. Accountability Telemetry & Dark Mode
* **Obsidian Telemetry Hero**: Live `₹` billing assurance and concentric triple activity rings (Verified Complete, Pre-09:30 Punctuality, Exit Integrity).
* **Inspector Drawer & Bulk Dock**: Click any mentor row for shift timeline & audit inspection, or multi-select rows for batch reconciliation, WhatsApp nudges, or approved leave.
* **Spotlight (`⌘K` / `Ctrl+K`) & Adaptive Dark Mode**: Instant keyboard search across mentors, commands, and campuses with full Light/Dark theme switching.

<p align="center">
  <img src="assets/screenshots/07-dark-mode.png" width="96%" alt="CipherTrack Apple Dark Mode" />
</p>

---

### 2. Daily Attendance Reconciliation & Immutable Audit Trail
* **Timetable Matrix**: Auto-suggest timetable pairing (`09:15 AM – 05:00 PM`), manual time overrides, and half-day/leave regularization.
* **Coordinator Audit Log**: Tracks every reconciliation, CSV batch import, manual punch, and audit lock with timestamps and exportable CSV.

<p align="center">
  <img src="assets/screenshots/02-reconciliation.png" width="96%" alt="Daily Attendance Reconciliation Desk" />
</p>

---

### 3. Automated Reminders & Live iPhone Simulator
* **Configurable Rule Toggles**: Persistable iOS toggles for `09:15 AM Pre-Class Alert`, `04:45 PM Exit Safeguard`, and `09:40 AM Lead Punctuality Digest`.
* **Two-Way WhatsApp Sync**: Simulate mentor replies with quick-reply chips and apply confirmations directly to the roster via **Sync Punch**.

<p align="center">
  <img src="assets/screenshots/03-reminders-whatsapp.png" width="96%" alt="Automated Reminders & Live WhatsApp Simulator" />
</p>

---

### 4. Intelligence, 7-Day SLA Trends & INR (`₹`) Exposure
* **Live Distributions & SVG Trajectory**: Arrival timing distribution and 7-day punctuality/exit curves recomputed automatically on every edit.
* **Cross-Campus Comparison & Dynamic Root Causes**: Compare live SLA compliance across all 4 universities and adjust hourly mentor billing rates (`₹/hr`).

<p align="center">
  <img src="assets/screenshots/06-intelligence-trends.png" width="96%" alt="Campus Intelligence & SLA Trends" />
</p>

---

### 5. Exception Desk & Printable University Audit Report
* **Granular Exception Filtering**: Filter by Late Arrival, Missing Check-Out, Missing Check-In, Under-Hours (`< 7.5h`), or Absent.
* **Print-Ready Sign-Off & Lock**: Generate formal university governance reports with `@media print` styling, signature blocks, and persistent audit locking.

<p align="center">
  <img src="assets/screenshots/05-university-audit-report.png" width="96%" alt="Official University Audit Report" />
</p>

---

## System Architecture

```mermaid
flowchart LR
    A["Campus CSV / Manual Entry"] --> B["CipherTrack State Engine"]
    C["Class Schedule (09:30 AM IST)"] --> B

    subgraph Governance Core
        B --> D{"Arrival & Exit Check"}
        D -- "Before 09:30 AM" --> E["On-Time Verified"]
        D -- "After 09:30 AM" --> F["Late Arrival Flag"]
        D -- "Missing Punch" --> G["Auto-Pair / Reconcile"]
    end

    subgraph Proactive Dispatch
        B --> H["09:15 AM Pre-Class Alert"]
        B --> I["04:45 PM Exit Safeguard"]
        B --> J["WhatsApp Reply Sync"]
    end

    G --> K["Immutable Audit Trail"]
    E --> L["Locked University Report & INR Summary"]
    K --> L
```

---

## Quick Start

Zero build steps or external dependencies required.

```bash
# Serve locally with Python
python -m http.server 3000

# Or with Node.js
npx serve .
```

Open **`http://localhost:3000`** in your browser. Press **`⌘K`** (or **`Ctrl+K`**) anytime for Spotlight search.

---

## Technology Stack

| Layer | Technology | Highlights |
| :--- | :--- | :--- |
| **Design Language** | Apple India (`apple.com/in`) & HIG | Frosted glass navbars, obsidian hero stage, activity rings, Light/Dark themes |
| **Typography** | SF Pro / Inter & SF Mono | Tight display tracking, `tabular-nums` alignment, crisp `₹` INR formatting |
| **Application Engine** | Vanilla ES6+ JavaScript | Multi-campus `localStorage` persistence, real RFC-4180 CSV parser, SVG charts |
| **Printing & Exports** | Native `@media print` & CSV Blobs | Clean PDF audit print layout plus attendance, SLA, and audit trail CSV exports |

---

<p align="center">
  <sub>CipherTrack is maintained by the CipherSchools EdTech Operations &amp; University Delivery Team.</sub>
</p>
