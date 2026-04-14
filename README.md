# ইউনিয়ন পরিষদ হোল্ডিং ট্যাক্স ব্যবস্থাপনা সিস্টেম
## Union Parishad Holding Tax Management System

---

## 📁 Project Structure

```
union-parishad-tax/
├── public/
│   └── favicon.ico
├── src/
│   ├── firebase.ts              # Firebase initialization & config
│   ├── storage.ts               # Hybrid Firestore + IndexedDB storage
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── QRCode.tsx
│   │   └── TaxReceipt.tsx
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── CitizenForm.tsx
│   │   ├── VerifyPage.tsx
│   │   ├── LoginPage.tsx
│   │   └── AdminDashboard/
│   │       ├── index.tsx
│   │       ├── PendingTab.tsx
│   │       ├── HoldingListTab.tsx
│   │       ├── TaxRecordsTab.tsx
│   │       ├── AdminsTab.tsx
│   │       └── SettingsTab.tsx
│   ├── utils/
│   │   └── bengali.ts           # Bengali number/date utilities
│   ├── hooks/
│   │   ├── useAuth.ts           # Firebase auth hook
│   │   └── useData.ts           # Real-time data subscription hook
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── firestore.rules              # Firestore security rules
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm create vite@latest union-parishad-tax -- --template react-ts
cd union-parishad-tax
npm install
npm install firebase idb qrcode.react sonner lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 2. Configure Firebase
- Go to [Firebase Console](https://console.firebase.google.com)
- Create a new project
- Enable **Firestore Database** and **Authentication** (Google Sign-In)
- Copy your config into `src/firebase.ts`

### 3. Set Firestore Rules
Deploy the security rules from `firestore.rules`

### 4. Initialize Admin
In Firestore console, create collection `admins` with your email as document ID:
```
admins/
  your-email@gmail.com: { email: "your-email@gmail.com" }
```

### 5. Run
```bash
npm run dev
```

---

## 📦 package.json

```json
{
  "name": "union-parishad-tax",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "firebase": "^10.7.0",
    "idb": "^8.0.0",
    "lucide-react": "^0.309.0",
    "qrcode.react": "^3.1.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "sonner": "^1.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31",
    "tailwindcss": "^3.3.6",
    "typescript": "^5.3.0",
    "vite": "^5.0.0"
  }
}
```

---

## 🔐 Firestore Security Rules (firestore.rules)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isAdmin() {
      return request.auth != null &&
        exists(/databases/$(database)/documents/admins/$(request.auth.token.email));
    }

    match /citizens/{citizenId} {
      allow create: if true;
      allow read: if resource.data.status == 'approved' || isAdmin();
      allow update, delete: if isAdmin();
    }

    match /taxRecords/{recordId} {
      allow read: if true;
      allow create, update, delete: if isAdmin();
    }

    match /admins/{email} {
      allow read: if isAdmin();
      allow write: if isAdmin();
    }

    match /settings/{doc} {
      allow read: if true;
      allow write: if isAdmin();
    }
  }
}
```

---

## 🌐 Key Features

| Feature | Implementation |
|---|---|
| Real-time sync | Firestore `onSnapshot` |
| Offline support | IndexedDB via `idb` |
| Authentication | Firebase Google Auth |
| Bengali numerals | Custom utility (`toBengaliNum`) |
| QR Code | `qrcode.react` library |
| Toast notifications | `sonner` library |
| Print receipt | `window.print()` + CSS `@media print` |

---

## 📱 Pages

| Route | Page | Access |
|---|---|---|
| `/` | হোম পেজ | Public |
| `/form` | নিবন্ধন ফর্ম | Public |
| `/verify` | রেকর্ড যাচাই | Public |
| `/admin` | অ্যাডমিন ড্যাশবোর্ড | Admin Only |

---

## 🎨 Design System

- **Primary**: Green `#15803d` (সরকারি সবুজ)
- **Background**: Slate `#f8fafc`
- **Font**: Noto Serif Bengali (titles) + Noto Sans Bengali (body)
- **Layout**: Responsive, mobile-first

---

Built with ❤️ for Digital Bangladesh 🇧🇩
