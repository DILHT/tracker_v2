# USCSSACO Issue Resolution Tracker — Frontend

A modern, responsive web application for tracking and resolving issues across 14 departments and 28 branches. Built with React, Vite, and Tailwind CSS with a sleek dark mode.

## 🌟 Features

- **Dashboard**: Real-time overview of issue statistics, trends, and department breakdowns
- **Issue Management**: Create, view, edit, and track issues by status and priority
- **Multi-level Tracking**: View issues by department, branch, status, and risk level
- **Data Visualization**: Interactive charts showing issue distribution and risk analysis
- **Export to Excel**: Download issue data for reporting and analysis
- **Dark Mode**: Seamless light/dark theme with persistent user preference
- **Real-time Updates**: Automatic data refresh and optimistic UI updates
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Secure Authentication**: Supabase JWT-based auth with automatic token refresh

## 🛠️ Tech Stack

- **Frontend Framework**: React 19.2
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS 4 with custom dark mode
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router 7
- **UI Components**: Radix UI + custom components
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Authentication**: Supabase
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- A Supabase project with auth enabled
- Access to the FastAPI backend API

### Installation

1. **Clone the repository** (if using git):
   ```bash
   git clone <repository-url>
   cd frontend2
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env.local` file in the root directory:
   ```bash
   # Get these from your Supabase Dashboard → Settings → API
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   
   # Your FastAPI backend URL
   VITE_API_URL=https://your-api.com
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```
   The app will open at `http://localhost:5173`

## 📦 Development

### Available Scripts

```bash
# Start development server with hot reload
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Run ESLint to check code quality
npm run lint
```

### Development Features

- **Hot Module Replacement (HMR)**: Changes reflect instantly without page reload
- **Development-Only Features**: Sample data loader only appears in dev mode
- **API Proxy**: During dev, `/api/*` requests proxy to `http://localhost:8000`

## 🌍 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | Yes |
| `VITE_SUPABASE_ANON_KEY` | Supabase public anon key (safe for frontend) | Yes |
| `VITE_API_URL` | FastAPI backend URL | No* |

*Falls back to `https://randcback.onrender.com` if not provided

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Base UI components (Modal, Button, Badge)
│   ├── IssueForm.jsx    # Form for creating/editing issues
│   ├── IssueTable.jsx   # Data table displaying issues
│   ├── Layout.jsx       # Main app layout with sidebar & navbar
│   └── StatCard.jsx     # Summary stat cards on dashboard
├── pages/               # Page components (one per route)
│   ├── Dashboard.jsx    # Main dashboard with stats & charts
│   ├── IssuesPage.jsx   # List all issues
│   ├── IssueDetail.jsx  # Single issue detail view
│   ├── DepartmentPage.jsx
│   ├── BranchPage.jsx
│   └── LoginPage.jsx    # Auth entry point
├── context/             # React Context for global state
│   ├── AuthContext.jsx  # User auth & session
│   └── ThemeContext.jsx # Dark/light mode
├── utils/               # Utility functions
│   ├── api.js           # Axios instance & API endpoints
│   ├── constants.js     # Shared constants
│   └── supabase.js      # Supabase client
├── App.jsx              # App router & layout
├── main.jsx             # Entry point
└── index.css            # Global styles & theme variables
```

## 🎨 Theming

The app uses CSS variables for theming. Dark mode is controlled by the `ThemeContext`:

- **Light mode**: Default theme with light backgrounds
- **Dark mode**: Black backgrounds (#000000) and dark grey cards (#0a0a0a)
- **Cards**: Colored top border (2px) matching stat type
- **Persistent**: User preference saved to localStorage

To change colors, edit the CSS variables in `src/index.css`.

## 🔐 Authentication

The app uses **Supabase JWT authentication**:

1. User logs in at `/login`
2. Supabase issues a JWT token
3. Token is stored in session and automatically included in all API requests
4. Token auto-refreshes before expiration
5. Unauthenticated users are redirected to login

**Note**: Supabase anon key in `.env` is safe for frontend — it's publicly visible.

## 📊 Data Flow

```
React Component
    ↓
useQuery (TanStack Query)
    ↓
api.js (Axios)
    ↓
Adds JWT Token → FastAPI Backend
    ↓
Response → Cached locally → UI updates
```

## 🚢 Production Deployment

### Build

```bash
npm run build
```

This creates an optimized production build in `dist/`:
- Minified code
- Tree-shaken unused imports
- Optimized CSS
- Hashed file names for caching

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Vercel will prompt you to set environment variables automatically.

### Deploy Elsewhere

1. Build: `npm run build`
2. Deploy the `dist/` folder to your hosting (Netlify, AWS S3, GitHub Pages, etc.)
3. Set environment variables on your hosting platform
4. Ensure `.env.local` is **never** committed to git (it's in `.gitignore`)

### Production Safety Checks

✅ Sample data loader only visible in dev mode  
✅ No hardcoded API URLs  
✅ No console.log statements  
✅ No sensitive data in code  
✅ Authentication required for all routes  

## 🔧 Configuration

### Vite Config

The `vite.config.js` includes:
- React JSX plugin
- Tailwind CSS v4 plugin
- Path alias `@` → `src/`
- API proxy for local development

### ESLint

ESLint is configured for React and hooks. Run:
```bash
npm run lint
```

## 🐛 Debugging

### Development Console

- Open browser DevTools: `F12`
- Network tab: See API requests/responses
- React DevTools: Installed as browser extension

### Slow API Requests?

Check `src/utils/api.js` — it uses Axios interceptors to automatically add JWT tokens to requests.

### Auth Issues?

Check `src/context/AuthContext.jsx` — it handles session detection and refresh.

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📝 License

[Add your license here]

## 👥 Contributing

[Add contribution guidelines if applicable]

## 📧 Support

For issues or questions, contact your-email@example.com

---

**Last Updated**: April 2026  
**Version**: 1.0.0
