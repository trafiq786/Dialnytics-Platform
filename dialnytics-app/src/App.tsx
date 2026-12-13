import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./lib/auth";
import { DialerProvider } from "./lib/dialer";
import Shell, { navGroup } from "./components/Shell";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";

import AdminDashboard from "./pages/admin/Dashboard";
import Customers from "./pages/admin/Customers";
import CustomerDetail from "./pages/admin/CustomerDetail";
import Signups from "./pages/admin/Signups";
import Resellers from "./pages/admin/Resellers";
import Carriers from "./pages/admin/Carriers";
import AdminNumbers from "./pages/admin/Numbers";
import AdminCalls from "./pages/admin/Calls";
import AdminBilling from "./pages/admin/Billing";

import ResellerOverview from "./pages/reseller/Overview";

import CustomerOverview from "./pages/customer/Overview";
import Agents from "./pages/customer/Agents";
import CustomerNumbers from "./pages/customer/Numbers";
import Recordings from "./pages/customer/Recordings";
import CustomerBilling from "./pages/customer/Billing";

import AgentDashboard from "./pages/agent/Dashboard";
import AgentCalls from "./pages/agent/MyCalls";
import Messages from "./pages/agent/Messages";
import Attendance from "./pages/agent/Attendance";

function Loading() {
  return <div className="min-h-screen grid place-items-center text-muted">Loading…</div>;
}

function Protected({ children }: { children: JSX.Element }) {
  const { loading, session, configured } = useAuth();
  if (loading) return <Loading />;
  if (configured && !session) return <Navigate to="/login" replace />;
  return (
    <DialerProvider>
      <Shell>{children}</Shell>
    </DialerProvider>
  );
}

function HomeRedirect() {
  const { role } = useAuth();
  const g = navGroup(role);
  const to = g === "admin" ? "/admin" : g === "reseller" ? "/reseller" : g === "agent" ? "/agent" : "/customer";
  return <Navigate to={to} replace />;
}

export default function App() {
  const { session, configured } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={configured && session ? <HomeRedirect /> : <Login />} />
      <Route path="/signup" element={configured && session ? <HomeRedirect /> : <Signup />} />

      <Route path="/" element={<Protected><HomeRedirect /></Protected>} />

      <Route path="/admin" element={<Protected><AdminDashboard /></Protected>} />
      <Route path="/admin/customers" element={<Protected><Customers /></Protected>} />
      <Route path="/admin/customers/:id" element={<Protected><CustomerDetail /></Protected>} />
      <Route path="/admin/signups" element={<Protected><Signups /></Protected>} />
      <Route path="/admin/resellers" element={<Protected><Resellers /></Protected>} />
      <Route path="/admin/carriers" element={<Protected><Carriers /></Protected>} />
      <Route path="/admin/numbers" element={<Protected><AdminNumbers /></Protected>} />
      <Route path="/admin/calls" element={<Protected><AdminCalls /></Protected>} />
      <Route path="/admin/billing" element={<Protected><AdminBilling /></Protected>} />

      <Route path="/reseller" element={<Protected><ResellerOverview /></Protected>} />
      <Route path="/reseller/customers" element={<Protected><Customers /></Protected>} />

      <Route path="/customer" element={<Protected><CustomerOverview /></Protected>} />
      <Route path="/customer/agents" element={<Protected><Agents /></Protected>} />
      <Route path="/customer/numbers" element={<Protected><CustomerNumbers /></Protected>} />
      <Route path="/customer/recordings" element={<Protected><Recordings /></Protected>} />
      <Route path="/customer/billing" element={<Protected><CustomerBilling /></Protected>} />

      <Route path="/agent" element={<Protected><AgentDashboard /></Protected>} />
      <Route path="/agent/calls" element={<Protected><AgentCalls /></Protected>} />
      <Route path="/agent/messages" element={<Protected><Messages /></Protected>} />
      <Route path="/agent/attendance" element={<Protected><Attendance /></Protected>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
