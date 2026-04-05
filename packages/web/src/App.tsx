import { Routes, Route, Navigate } from 'react-router';
import { RootLayout } from '@/layouts/RootLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AdminRoute } from '@/components/AdminRoute';

// Store
import { StorePage } from '@/features/store/StorePage';
import { ScriptDetailPage } from '@/features/store/ScriptDetailPage';

// Cart
import { CartPage } from '@/features/cart/CartPage';
import { CheckoutPage } from '@/features/cart/CheckoutPage';

// Auth
import { LoginPage } from '@/features/auth/LoginPage';
import { DiscordCallback } from '@/features/auth/DiscordCallback';

// Dashboard
import { DashboardOverview } from '@/features/dashboard/DashboardOverview';
import { LicensesPage } from '@/features/dashboard/licenses/LicensesPage';
import { LicenseDetailPage } from '@/features/dashboard/licenses/LicenseDetailPage';
import { OrdersPage } from '@/features/dashboard/orders/OrdersPage';
import { DownloadsPage } from '@/features/dashboard/downloads/DownloadsPage';
import { SettingsPage } from '@/features/dashboard/settings/SettingsPage';

// Admin
import { AdminDashboard } from '@/features/admin/AdminDashboard';
import { AdminScriptsPage } from '@/features/admin/scripts/AdminScriptsPage';
import { AdminCustomersPage } from '@/features/admin/customers/AdminCustomersPage';
import { AdminLicensesPage } from '@/features/admin/licenses/AdminLicensesPage';
import { AdminOrdersPage } from '@/features/admin/orders/AdminOrdersPage';
import { AdminCouponsPage } from '@/features/admin/coupons/AdminCouponsPage';
import { AdminSettingsPage } from '@/features/admin/settings/AdminSettingsPage';

export function App() {
  return (
    <Routes>
      {/* Redirect root to default locale */}
      <Route path="/" element={<Navigate to="/pt-BR/store" replace />} />

      {/* Locale-scoped routes */}
      <Route path="/:locale" element={<RootLayout />}>
        {/* Public routes */}
        <Route element={<PublicLayout />}>
          <Route index element={<Navigate to="store" replace />} />
          <Route path="store" element={<StorePage />} />
          <Route path="store/:slug" element={<ScriptDetailPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
        </Route>

        {/* Auth routes */}
        <Route path="auth" element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="discord/callback" element={<DiscordCallback />} />
        </Route>

        {/* Dashboard routes (requires auth) */}
        <Route path="dashboard" element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<DashboardOverview />} />
            <Route path="licenses" element={<LicensesPage />} />
            <Route path="licenses/:licenseId" element={<LicenseDetailPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="downloads" element={<DownloadsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Admin routes (requires auth + admin role) */}
        <Route path="admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="scripts" element={<AdminScriptsPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="licenses" element={<AdminLicensesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/pt-BR/store" replace />} />
    </Routes>
  );
}
