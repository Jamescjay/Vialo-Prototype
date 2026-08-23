import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './layouts/AppShell';
import { Landing } from './pages/auth/Landing';
import { Login } from './pages/auth/Login';
import { RoleSelect } from './pages/auth/RoleSelect';
import { SetPassword } from './pages/auth/SetPassword';
import { AdminDashboard } from './pages/admin/Dashboard';
import { Inventory } from './pages/admin/Inventory';
import { AdminCustomers } from './pages/admin/Customers';
import { Suppliers } from './pages/admin/Suppliers';
import { Finance } from './pages/admin/Finance';
import { Analytics } from './pages/admin/Analytics';
import { Reports } from './pages/admin/Reports';
import { Administration } from './pages/admin/Administration';
import { CashierDashboard } from './pages/cashier/Dashboard';
import { ViewStocks } from './pages/cashier/ViewStocks';
import { CashierCustomers } from './pages/cashier/Customers';
import { CashierSales } from './pages/cashier/Sales';
import { Pos } from './pages/cashier/Pos';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/select-role" element={<RoleSelect />} />
      <Route path="/login/admin" element={<Login role="admin" />} />
      <Route path="/login/cashier" element={<Login role="cashier" />} />
      <Route path="/set-password" element={<SetPassword />} />

      <Route path="/admin" element={<AppShell role="admin" />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="finance" element={<Finance />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="reports" element={<Reports />} />
        <Route path="administration" element={<Administration />} />
      </Route>

      <Route path="/cashier" element={<AppShell role="cashier" />}>
        <Route index element={<Navigate to="/cashier/dashboard" replace />} />
        <Route path="dashboard" element={<CashierDashboard />} />
        <Route path="stocks" element={<ViewStocks />} />
        <Route path="customers" element={<CashierCustomers />} />
        <Route path="sales" element={<CashierSales />} />
        <Route path="pos" element={<Pos />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
