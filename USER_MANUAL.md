# BruClinic — Complete Staff & User Manual

**Borana University Clinic Management System (BruClinic v2.0)**  
*Location:* Yabelo, Oromia, Ethiopia  
*Target Audience:* All Clinic Staff — Receptionists, Triage & Emergency Nurses, OPD Clinicians/Doctors, Laboratory Technicians, Pharmacists, ICT Specialists, and System Administrators

---

## Table of Contents
1. [Getting Started & Signing In](#1-getting-started--signing-in)
   - [1.1 Accessing the System](#11-accessing-the-system)
   - [1.2 First-Time Login & Password Change](#12-first-time-login--password-change)
   - [1.3 Automatic Idle Screen Lock](#13-automatic-idle-screen-lock)
   - [1.4 Special System Screens (Maintenance & IP Ban)](#14-special-system-screens-maintenance--ip-ban)
2. [Workspace Overview & Common Features (All Users)](#2-workspace-overview--common-features-all-users)
   - [2.1 Top Header & Controls](#21-top-header--controls)
   - [2.2 Language Selection (English, Afaan Oromoo, Amharic)](#22-language-selection-english-afaan-oromoo-amharic)
   - [2.3 Live Notifications & Alerts](#23-live-notifications--alerts)
   - [2.4 Internal Staff Messaging](#24-internal-staff-messaging)
   - [2.5 Personal Settings & Profile Management](#25-personal-settings--profile-management)
3. [End-to-End Clinic Patient Journey](#3-end-to-end-clinic-patient-journey)
4. [Role-Specific User Guides](#4-role-specific-user-guides)
   - [4.1 Receptionist Guide](#41-receptionist-guide)
   - [4.2 Emergency & Triage Staff Guide](#42-emergency--triage-staff-guide)
   - [4.3 OPD Clinician / Doctor Guide](#43-opd-clinician--doctor-guide)
   - [4.4 Laboratory Technician Guide](#44-laboratory-technician-guide)
   - [4.5 Pharmacist Guide](#45-pharmacist-guide)
   - [4.6 ICT Specialist Guide](#46-ict-specialist-guide)
   - [4.7 System Administrator Guide](#47-system-administrator-guide)
5. [User Troubleshooting & Support](#5-user-troubleshooting--support)

---

## 1. Getting Started & Signing In

### 1.1 Accessing the System
1. Open a modern web browser (**Google Chrome**, **Microsoft Edge**, or **Mozilla Firefox**).
2. Navigate to your clinic's BruClinic URL (for example, `http://localhost:5173` on a local workstation, `http://<server-ip>` on the university intranet, or your clinic web address).
3. You will be presented with the **Sign In** screen (`/login`).
4. Enter your **Username** and **Password** provided by your System Administrator or ICT Specialist.
   - *Tip:* Click the eye icon inside the password field to temporarily verify what you typed.
5. Click **Sign In**. You will be automatically redirected to your department's dashboard.

> [!NOTE]
> **Login Protection:** After repeated failed login attempts (default: 8 attempts within 15 minutes), your account sign-in will be temporarily locked for security. Contact your System Administrator or ICT Specialist to unlock it.

---

### 1.2 First-Time Login & Password Change
If your account was newly created with a default password or had its password reset by an administrator:
1. Immediately after signing in, you will see a **Change Password** screen.
2. Enter your **Current Password** and choose a **New Password** (minimum 6 characters; mix of letters and numbers recommended).
3. Confirm the new password and submit. You will then enter your main workspace.

---

### 1.3 Automatic Idle Screen Lock
To protect patient confidentiality when you step away from a shared clinic computer:
- If there is no mouse or keyboard activity for the configured idle period (default: **15 minutes**), BruClinic locks the screen automatically.
- To resume your work, simply re-enter your **Password** on the lock screen (or click **Sign Out** if another staff member needs to log in).

---

### 1.4 Special System Screens (Maintenance & IP Ban)
- **Scheduled Maintenance:** If ICT or Administration enables Maintenance Mode during system updates, clinical screens pause and display a *"We'll be back shortly"* message. Click **Check again** once maintenance finishes.
- **403 Forbidden — IP Banned:** If a workstation's IP address is blocked by ICT Security, the system displays an **Access Restricted: IP Banned** screen showing the device's IP address. Contact Borana University ICT Security if this was triggered in error.

---

## 2. Workspace Overview & Common Features (All Users)

### 2.1 Top Header & Controls
Across every page in BruClinic, the top header provides quick utilities:
- **Sidebar Toggle (`☰`):** Collapse or expand the left navigation menu to gain more workspace on smaller screens.
- **Theme Switcher (Sun / Moon icon):** Switch between **Light Mode** and **Dark Mode**.
- **Language Selector:** Switch the entire interface language at any time.
- **Messages Icon:** Jump directly to your internal staff inbox (`/messages`). A badge shows unread message counts.
- **Notifications Bell:** View real-time alerts tailored to your role.
- **Sign Out:** Always sign out before leaving a shared workstation at the end of your shift.

### 2.2 Language Selection (English, Afaan Oromoo, Amharic)
BruClinic supports three languages:
- **English**
- **Afaan Oromoo**
- **Amharic (አማርኛ)**

You can switch languages from the **Login screen**, the **Top Header**, or inside **Settings** (`/settings`). Your choice is saved automatically.

### 2.3 Live Notifications & Alerts
Click the **Bell icon** in the top header or open **Notifications** (`/notifications`) from the sidebar:
- **Role-Targeted Alerts:** You only see alerts relevant to your department (e.g., Red/Yellow ER cases for Emergency, pending prescriptions for Pharmacy, pending tests for Lab, security events for ICT/Admin).
- **Dismiss / Clear:** Dismiss individual alerts or clear all alerts. Cleared alerts can be restored from the **Notifications** page if needed.

### 2.4 Internal Staff Messaging
Open **Messages** (`/messages`) from the sidebar or top header to communicate securely with colleagues across departments:
1. Click **New Message** (or select an existing staff conversation).
2. Choose the recipient staff member (or search by name/role).
3. Type your message and press **Send**.
4. You can also filter conversations and mark threads as read.

### 2.5 Personal Settings & Profile Management
Open **Settings** (`/settings`) from the bottom of the left sidebar or your profile area:
- **Profile Photo:** Upload a profile picture (JPEG, PNG, WebP, or GIF up to 600 KB) or remove your current photo.
- **Change Password:** Update your password at any time by providing your current password and a new password.
- **Appearance & Language:** Configure Light/Dark theme and preferred display language.
- **Quick Workspace Links:** Jump straight to the core pages for your role.

---

## 3. End-to-End Clinic Patient Journey

Every clinical visit follows a coordinated multi-department workflow inside BruClinic:

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────────────┐
│  1. Reception    │────▶│  2. Emergency /  │────▶│  3. OPD Clinician        │
│  Register / Find │     │     Triage       │     │  Consult & Examine       │
│  Check-In Visit  │     │  Record Vitals   │     │  (Request Lab if needed) │
└──────────────────┘     └──────────────────┘     └────────────┬─────────────┘
                                                               │
                 ┌─────────────────────────────────────────────┤
                 ▼                                             ▼
┌─────────────────────────────────┐             ┌─────────────────────────────┐
│  4. Laboratory (If ordered)     │             │  5. Assessment & Rx         │
│  Log & Verify Test Results      │────────────▶│  Final Diagnosis &          │
│  (Auto-returns to Doctor Queue) │             │  Prescribe Medication       │
└─────────────────────────────────┘             └──────────────┬──────────────┘
                                                               │
                                                               ▼
                                                ┌─────────────────────────────┐
                                                │  6. Pharmacy                │
                                                │  Dispense Clinic Stock or   │
                                                │  Issue Outside Purchase Slip│
                                                └─────────────────────────────┘
```

---

## 4. Role-Specific User Guides

### 4.1 Receptionist Guide
**Primary Pages:** Reception Dashboard (`/reception`), Patients (`/patients`), Appointments (`/appointments`), Medical Records (`/records`)

1. **Finding or Registering a Patient (`/patients`):**
   - Search by **Patient Name**, **Card ID**, or **Phone Number** before creating a new record to avoid duplicates.
   - To register a new patient, click **Register New Patient**.
   - Fill in Name, Age / Date of Birth, Gender, Phone/Contact, Affiliation (e.g., Student, Staff, Community), Allergies, and Card Details. *(Blood group is optional if unknown).*
   - Upon saving, BruClinic automatically assigns a unique **Card ID**. You can print the patient's clinic ID card directly.
2. **Checking In a Patient (`/reception`):**
   - Select the patient, enter the **Reason for Visit**, **Urgency** (`Normal`, `Urgent`, `Emergency`), and **Destination** (Triage / OPD Doctor / Emergency).
   - Submit to place the patient into the live clinic queue.
3. **Managing Appointments (`/appointments`):**
   - Schedule follow-up appointments by choosing the patient, assigned doctor, date/time, and reason.
   - Update appointment status (`Scheduled`, `Completed`, `Cancelled`).
4. **Viewing Medical Records (`/records`):**
   - View past visit summaries and patient history when assisting returning patients.

---

### 4.2 Emergency & Triage Staff Guide
**Primary Pages:** Emergency Dashboard (`/emergency`), Patients (`/patients`), Medical Records (`/records`)

1. **Monitoring Incoming Cases (`/emergency`):**
   - View active triage and emergency cases organized by **Acuity Color Code**:
     - **Red (Resuscitation / Immediate)**
     - **Yellow (Urgent)**
     - **Green (Non-Urgent / Standard)**
2. **Recording Triage & Vitals:**
   - Open an incoming patient case.
   - Check existing **Allergies** and prior patient history before treatment.
   - Record vital signs: **Blood Pressure**, **Heart Rate**, **Temperature**, **Respiratory Rate**, **SpO2**, **Weight**, and **Triage Notes**.
3. **Emergency Bay Management:**
   - Assign patients to available ER beds/bays on the bay map and update bay occupancy when discharged or transferred.
4. **Forwarding to Doctor:**
   - Once triage observations are complete, forward the patient to the **OPD Doctor Queue** (or assign an attending doctor directly).

---

### 4.3 OPD Clinician / Doctor Guide
**Primary Pages:** OPD Dashboard (`/opd`), Patients (`/patients`), Appointments (`/appointments`), Medical Records (`/records`), Doctors (`/doctors`)

1. **Reviewing the Consultation Queue (`/opd`):**
   - View patients waiting for consultation, sorted by urgency and wait time.
   - Click a patient visit to open the active consultation workspace.
2. **Ordering Laboratory Investigations (Optional):**
   - You do **not** need a final diagnosis before ordering lab tests.
   - Go to the **Lab Request** tab/section inside the active visit.
   - Select or enter each test, its category, specimen type, urgency, and clinical indication.
   - Each test creates a separate lab order. Once all tests are completed by the lab, the patient automatically returns to your queue for review.
3. **Recording Assessment & Diagnosis:**
   - Review patient vitals, allergies, and any returned lab results.
   - Enter **Symptoms**, **Clinical Examination Notes**, and **Diagnosis**.
   - *Tip:* If similar existing diagnoses appear as suggestions, verify and click the accurate suggestion so clinic reporting remains consistent.
4. **Writing Prescriptions:**
   - Select medicines from the clinic formulary, and enter **Dose**, **Frequency**, **Duration**, **Quantity**, and **Patient Instructions**.
   - Choose **Clinic Pharmacy** when sufficient stock is shown, or **Outside Purchase** if out of stock / custom medicine.
   - *Note:* If prescribing for female patients of childbearing age when applicable, check pregnancy status as prompted.
5. **Completing the Visit:**
   - Click **Complete Visit** once assessment, lab reviews, and prescriptions are finished.
   - Completed visits become read-only medical records; any future visit starts with a new check-in at Reception.
6. **Doctor Availability (`/doctors`):**
   - Check doctor schedules and toggle availability status as needed.

---

### 4.4 Laboratory Technician Guide
**Primary Pages:** Laboratory Dashboard (`/laboratory`), Medical Records (`/records`)

1. **Reviewing Pending Lab Orders (`/laboratory`):**
   - Filter orders by **Status** (`Pending`, `Completed`, `All`), **Priority** (`STAT/Urgent`, `Routine`), **Category**, or search by patient name/code.
   - Grouped requests show all tests ordered together for a single patient visit.
2. **Entering & Verifying Test Results:**
   - Click on a pending test group to open the **Result Entry** modal.
   - For each requested test, enter:
     - **Result Value**
     - **Unit** and **Reference Range** (auto-filled for standard preset tests when available)
     - **Abnormal Flag** (if outside normal clinical range)
     - **Technician Initials** and **Comments**
   - Save and verify the results. Once all tests in the visit are completed, the visit automatically routes back to the requesting OPD Doctor's queue.
3. **Printing Lab Reports:**
   - Click the **Print** icon on any completed lab request group to generate a clean formatted laboratory report slip for the patient or clinician.

---

### 4.5 Pharmacist Guide
**Primary Pages:** Pharmacy Dashboard (`/pharmacy-board`), Pharmacy & Inventory (`/pharmacy`)

1. **Dispensing Prescriptions (`/pharmacy-board`):**
   - View all incoming prescriptions under the **Pending** filter (or switch to **Dispensed** / **All**).
   - Click a pending order to review prescribed medicines, dosage, quantity, and doctor instructions.
   - Review the dispensing source (**Clinic Pharmacy** vs **Outside Purchase**). If stock changed since the doctor wrote the prescription, you may switch an item between Clinic dispense and Outside purchase before confirming.
   - Click **Confirm Dispense** to deduct dispensed stock from inventory and mark the order complete.
2. **Printing Prescription Slips:**
   - Clinic-dispensed items and outside-purchase items print on separate clear slips. Click the **Print** button to print either slip for the patient.
3. **Managing Medicine Inventory (`/pharmacy` & `/pharmacy-board`):**
   - Monitor KPI boxes for **Low Stock** and **Out of Stock** items.
   - **Add New Medicine:** Click **Add Medicine** to register a new drug with category, stock level, minimum threshold, unit cost, expiry date, and optional product image.
   - **Restock Existing Medicine:** Click the **Restock** action on any medicine to add newly arrived batch quantities.

---

### 4.6 ICT Specialist Guide
**Primary Pages:** ICT Dashboard (`/`), Staff Accounts (`/staff-accounts`), Security Center (`/security`), Backup & Restore (`/backup`)

1. **Monitoring System Health (`/`):**
   - Track active staff count, available doctors, critical security alerts, **currently locked accounts** (real-time), and last backup timestamp.
2. **Managing Staff Accounts (`/staff-accounts`):**
   - Create new user accounts for Receptionists, OPD Doctors, Emergency Staff, Pharmacists, and Lab Technicians. *(Note: ICT cannot create or modify System Administrator accounts).*
   - **Unlock Locked Accounts:** If a user exceeds failed sign-in attempts, click the **Unlock** button on their row to immediately clear their lockout.
   - **Reset Passwords:** Reset forgotten passwords and enforce password change on next sign-in.
   - **Activate / Deactivate:** Temporarily disable access when staff leave or go on extended leave.
3. **Security Center (`/security`):**
   - **Security Overview & Audit Trail:** Review failed login attempts, critical security events, and full user activity audit logs.
   - **IP Ban Management:** Ban suspicious or abusive IP addresses (with optional reason and expiration time), or unban cleared IPs. Loopback addresses (`127.0.0.1`) are protected against accidental self-ban.
   - **System Configuration:** Adjust **Session Timeout** (hours), **Max Failed Login Attempts**, **Lockout Duration** (minutes), and **Maintenance Mode** (with custom user message).
4. **Backup & Restore (`/backup`):**
   - Generate and download full JSON database backups.
   - Upload a backup file for dry-run validation (checks row counts and integrity) before restoring if disaster recovery is needed.

---

### 4.7 System Administrator Guide
**Primary Pages:** Admin Dashboard (`/admin`), plus full access to all clinical pages (`/patients`, `/appointments`, `/records`, `/pharmacy`, `/doctors`), **Reports** (`/reports`), **Staff Accounts** (`/staff-accounts`), **Security Center** (`/security`), and **Backup & Restore** (`/backup`).

1. **Executive Clinic Overview (`/admin`):**
   - Monitor live clinic-wide metrics: total registered patients, active queue, completed visits, ER occupancy, medicine stock alerts, and staff activity.
2. **Clinical Reports & Analytics (`/reports`):**
   - Generate operational and epidemiological reports across date ranges (patient volume, top diagnoses, lab utilization, pharmacy dispensing statistics) and export/print summaries.
3. **Full Staff & Security Governance:**
   - Perform all ICT actions plus full creation/management of **Administrator** and **ICT** accounts.
   - Configure Clinic Profile (clinic name, campus location, login background image, and default initial password policy).
4. **Cross-Department Oversight:**
   - Administrators can inspect patient records, appointments, pharmacy inventory, and doctor availability directly to resolve bottlenecks or support clinical audits.

---

## 5. User Troubleshooting & Support

| Issue | What to Do |
| :--- | :--- |
| **"Invalid username or password"** | Verify Caps Lock is off and check spelling using the eye icon. If forgotten, ask Admin/ICT to reset your password. |
| **"Too many sign-in attempts. Try again later."** | Wait for the lockout period (default 15 minutes) or ask ICT/Admin to click **Unlock** on your account in Staff Accounts. |
| **"Your IP address has been banned"** | Your computer's network IP is blocked in Security Center. Contact Borana University ICT Security with the IP shown on the screen. |
| **Screen locked while working** | Enter your password on the idle lock screen to resume right where you left off. |
| **"Unable to reach the clinic server"** | Check your LAN/Wi-Fi cable or connection. On offline workstations, verify the local clinic launcher (`start-offline.bat`) is running. |
| **Page or data looks stale** | Click the **Refresh** button on your dashboard or press `F5` / `Ctrl + R` in your browser. |

---

*Manual prepared for Borana University Clinic (BruClinic v2.0) — Yabelo, Oromia, Ethiopia.*
