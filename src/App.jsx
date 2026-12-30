import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import AcceptInvitationPage from './pages/auth/AcceptInvitationPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import BuyerPayUploadPage from './pages/buyer/BuyerPayUploadPage';
import BuyerPlotsPage from './pages/buyer/BuyerPlotsPage';
import BuyersPage from './pages/buyers/BuyersPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import { NoSocietyPage, UnauthorizedPage } from './pages/errors/AccessPages';
import InstallmentsPage from './pages/installments/InstallmentsPage';
import PlotsPage from './pages/inventory/PlotsPage';
import ProjectsBlocksPage from './pages/inventory/ProjectsBlocksPage';
import LedgerPage from './pages/ledger/LedgerPage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import PaymentsPage from './pages/payments/PaymentsPage';
import VerificationQueuePage from './pages/payments/VerificationQueuePage';
import LandingPage from './pages/public/LandingPage';
import PaymentSuccessPage from './pages/public/PaymentSuccessPage';
import {
  PrivacyPolicyPage,
  RefundPolicyPage,
  TermsOfServicePage,
} from './pages/public/PolicyPages';
import PricingPage from './pages/public/PricingPage';
import SocietyCheckoutPage from './pages/public/SocietyCheckoutPage';
import ReportsPage from './pages/reports/ReportsPage';
import SettingsPage from './pages/settings/SettingsPage';
import SetupStatusPage from './pages/SetupStatusPage';
import SocietiesPage from './pages/societies/SocietiesPage';

const STAFF_ROLES = ['ADMIN_OWNER', 'ACCOUNTANT_STAFF'];
const ALL_ROLES = ['ADMIN_OWNER', 'ACCOUNTANT_STAFF', 'PLOT_BUYER'];

const ROUTE_TITLES = {
  '/': 'ZameenPay — Every Plot. Every Installment. On Time.',
  '/pricing': 'Pricing Plans (PKR) | ZameenPay',
  '/society-signup': 'Society Plan Checkout | ZameenPay',
  '/payment-success': 'Payment Verification | ZameenPay',
  '/privacy': 'Privacy Policy | ZameenPay',
  '/terms': 'Terms of Service | ZameenPay',
  '/refund-policy': 'Refund & Cancellation Policy | ZameenPay',
  '/login': 'Sign In | ZameenPay',
  '/register': 'Buyer Registration | ZameenPay',
  '/forgot-password': 'Forgot Password | ZameenPay',
  '/reset-password': 'Reset Password | ZameenPay',
  '/accept-invitation': 'Accept Staff Invitation | ZameenPay',
  '/status': 'System Health Status | ZameenPay',
  '/unauthorized': 'Access Restricted | ZameenPay',
  '/no-society': 'Society Onboarding | ZameenPay',
  '/dashboard': 'Dashboard | ZameenPay',
  '/societies': 'Society & Staff Management | ZameenPay',
  '/projects': 'Projects & Blocks | ZameenPay',
  '/plots': 'Plots Inventory | ZameenPay',
  '/buyers': 'Buyers Management | ZameenPay',
  '/installments': 'Installments & Allocations | ZameenPay',
  '/payments': 'Payments & Receipts | ZameenPay',
  '/verification': 'Payment Verification Queue | ZameenPay',
  '/my-plots': 'My Plots & Schedule | ZameenPay',
  '/pay-upload': 'Upload Payment Proof | ZameenPay',
  '/ledger': 'Financial Ledgers & Receipts | ZameenPay',
  '/reports': 'Financial Reports & Analytics | ZameenPay',
  '/notifications': 'Notifications | ZameenPay',
  '/settings': 'Profile & Settings | ZameenPay',
};

function RouteTitleManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || 'ZameenPay — Real Estate Installment SaaS';
  }, [pathname]);
  return null;
}

function ClarityAnalytics() {
  useEffect(() => {
    const projectId = (import.meta.env.VITE_CLARITY_PROJECT_ID || '').trim();
    if (!projectId || projectId.startsWith('[')) return;
    if (document.getElementById('zp-clarity-script')) return;

    window.clarity =
      window.clarity ||
      function (...args) {
        (window.clarity.q = window.clarity.q || []).push(args);
      };
    const script = document.createElement('script');
    script.id = 'zp-clarity-script';
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`;
    document.head.appendChild(script);
  }, []);
  return null;
}

function ShellRoute({ title, allowedRoles = ALL_ROLES, children }) {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <AppLayout title={title}>{children}</AppLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ClarityAnalytics />
        <RouteTitleManager />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/society-signup" element={<SocietyCheckoutPage />} />
          <Route path="/payment-success" element={<PaymentSuccessPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsOfServicePage />} />
          <Route path="/refund-policy" element={<RefundPolicyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/accept-invitation" element={<AcceptInvitationPage />} />
          <Route path="/status" element={<AppLayout title="System Status"><SetupStatusPage /></AppLayout>} />
          <Route path="/unauthorized" element={<AppLayout title="Access Restricted"><UnauthorizedPage /></AppLayout>} />
          <Route path="/no-society" element={<ProtectedRoute><AppLayout title="Society Onboarding"><NoSocietyPage /></AppLayout></ProtectedRoute>} />

          {/* Role-Protected Workspace Routes */}
          <Route path="/dashboard" element={<ShellRoute title="Dashboard"><DashboardPage /></ShellRoute>} />
          <Route path="/societies" element={<ShellRoute title="Society & Staff Management" allowedRoles={['ADMIN_OWNER']}><SocietiesPage /></ShellRoute>} />
          <Route path="/projects" element={<ShellRoute title="Projects, Blocks & Categories" allowedRoles={['ADMIN_OWNER']}><ProjectsBlocksPage /></ShellRoute>} />
          <Route path="/plots" element={<ShellRoute title="Plots Inventory" allowedRoles={STAFF_ROLES}><PlotsPage /></ShellRoute>} />
          <Route path="/buyers" element={<ShellRoute title="Buyers Management" allowedRoles={STAFF_ROLES}><BuyersPage /></ShellRoute>} />
          <Route path="/installments" element={<ShellRoute title="Installments & Allocations" allowedRoles={STAFF_ROLES}><InstallmentsPage /></ShellRoute>} />
          <Route path="/payments" element={<ShellRoute title="Payments & Receipts" allowedRoles={STAFF_ROLES}><PaymentsPage /></ShellRoute>} />
          <Route path="/verification" element={<ShellRoute title="Payment Verification Queue" allowedRoles={STAFF_ROLES}><VerificationQueuePage /></ShellRoute>} />
          <Route path="/my-plots" element={<ShellRoute title="My Plots & Installment Schedule" allowedRoles={['PLOT_BUYER']}><BuyerPlotsPage /></ShellRoute>} />
          <Route path="/pay-upload" element={<ShellRoute title="Upload Payment Proof" allowedRoles={['PLOT_BUYER']}><BuyerPayUploadPage /></ShellRoute>} />
          <Route path="/ledger" element={<ShellRoute title="Financial Ledgers & Receipts"><LedgerPage /></ShellRoute>} />
          <Route path="/reports" element={<ShellRoute title="Financial Reports & Analytics" allowedRoles={STAFF_ROLES}><ReportsPage /></ShellRoute>} />
          <Route path="/notifications" element={<ShellRoute title="Notifications"><NotificationsPage /></ShellRoute>} />
          <Route path="/settings" element={<ProtectedRoute><AppLayout title="Profile & Settings"><SettingsPage /></AppLayout></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
