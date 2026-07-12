# Lead Management Dashboard 🚀

A professional, high-performance **Lead Management CRM** built with **React** and **Vite**. This application is designed to help businesses efficiently capture, track, and manage their sales pipeline with an intuitive glassmorphism-inspired interface, multi-user authentication support, and dynamic persistence.

---

## ✨ Core CRM Features

- **Multi-User Authentication & Authorization**:
  - **Email & Password Sign In/Sign Up**: Self-contained client-side verification and dynamic user registration.
  - **Real Google Sign-In & One Tap**: Loads the official Google Identity Services SDK. Google's secure JWT login token is decoded on the client-side to retrieve real names, emails, and profile pictures.
  - **Guest Access**: A sandbox login environment for quick testing.
- **Clean State by Default**:
  - Initiates all new user accounts (both guest and registered email/Google users) with a completely empty, fresh pipeline. Mock data has been removed to allow a real CRM initialization.
- **User-Isolated Storage Partitions**:
  - Dynamically partitions all leads in LocalStorage using sandboxed keys linked to the logged-in user: `leads_[user.email]`.
- **Full CRUD Operations**:
  - Add new leads instantly.
  - Edit existing lead information dynamically.
  - Delete outdated or invalid leads.
- **Lead Status Funnel**:
  - Track sales pipeline stages with distinct, color-coded badges: **Interested**, **Not Interested**, and **Converted**.
- **Intelligent Follow-up Tracking**:
  - **Today's Follow-ups**: Dedicated sidebar panel highlighting contacts scheduled for the current day.
  - **Overdue Visual Alerts**: Outlines follow-up inputs in warning red if their scheduled follow-up date has passed.
- **Robust Real-time Validation**:
  - Form fields validate formats dynamically (e.g. 10-digit phone numbers, valid email patterns, note minimum lengths). The submit button is disabled until the form is error-free.

---

## 🎨 Premium UI/UX Aesthetics

- **Sunset Scenery backdrop**: Yosemite sunset mountain backdrop tinting the login view.
- **Underline Input Fields**: Custom borderless underline form inputs with action icons aligned on the far right of the text inputs.
- **Ultra-Frosted Glassmorphism**: High-transparency card overlays (`background: rgba(255,255,255,0.08)`) with backdrop blur filters (`blur(25px)`).
- **Theme Support**: Integrated dark/light mode toggle adapting dynamically inside the main dashboard. The login page is locked exclusively to Yosemite Sunset Dark Mode.
- **Micro-Animations**: Smooth, bouncy hover effects (`cubic-bezier(0.16, 1, 0.3, 1)`) that make buttons and cards physically lift.

---

## ⚙️ Google Sign-In Integration Setup

To enable real Gmail accounts on your local development workspace, you will need to add a Google Client ID in the configuration:

1. Create or open the configuration file in `src/config.js`.
2. Configure it with your Google Developer Console OAuth Client ID:
   ```javascript
   export const CONFIG = {
     GOOGLE_CLIENT_ID: "YOUR_GOOGLE_CLIENT_ID_GOES_HERE"
   };
   ```
3. Set up JavaScript origins in Google Cloud Console:
   - Go to **APIs & Services** > **Credentials**.
   - Create a **Web Application** OAuth Client ID.
   - Under **Authorised JavaScript origins**, add: `http://localhost:5173`.
4. Run the development server. The custom Google button will automatically turn into Google's official One Tap prompt and Sign-in button iframe.

---

## 🔄 Lead Lifecycle Workflow

```mermaid
graph TD
    A[User Land on Page] --> B{Logged In?}
    B -- No --> C[Yosemite Login Page]
    C -- "Select Guest / Sign In / Google Sign In" --> D[Load User Profile]
    B -- Yes --> E[Dynamic Leads Load]
    
    D --> E
    E --> F[Lead Dashboard Workspace]
    
    F --> G{CRM Activity}
    G -- "Fill Form" --> H{Validation Check}
    H -- Invalid --> I[Disable Submit / Highlight Fields]
    H -- Valid --> J[Save Lead to leads_email]
    J --> E
    
    G -- "Scheduled Date Passed" --> K[Highlight Red as Overdue]
    K --> F
    
    G -- "Log Out" --> L[Wipe Active Session]
    L --> C
```

---

## 🚀 Tech Stack

- **Frontend**: React.js 19
- **Build Tool**: Vite
- **Styling**: Vanilla CSS3 (Custom Glassmorphism System)
- **Icons**: Lucide React
- **State Management**: React Hooks (`useState`, `useEffect`)
- **Persistence**: LocalStorage (Partitioned dynamically)

---

## 🏁 Getting Started

### Prerequisites
- Node.js (v18.x or higher recommended)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/its-Sittu/Sankh-Labs---Internship.git
   ```
2. Navigate to the project directory:
   ```bash
   cd "Skill Labs"
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

---
*Built with ❤️ focusing on seamless user experience and modern web standards.*
