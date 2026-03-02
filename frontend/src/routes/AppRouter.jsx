import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { AdminDashboardPage } from "../pages/admin/AdminDashboardPage";
import { AdminFeedbackPage } from "../pages/admin/AdminFeedbackPage";
import { AdminChatPage } from "../pages/admin/AdminChatPage";
import { AdminJobsPage } from "../pages/admin/AdminJobsPage";
import { InventoryPage } from "../pages/admin/InventoryPage";
import { ReportsPage } from "../pages/admin/ReportsPage";
import { BillsPage } from "../pages/client/BillsPage";
import { BookingPage } from "../pages/client/BookingPage";
import { ChatPage } from "../pages/client/ChatPage";
import { ClientDashboardPage } from "../pages/client/ClientDashboardPage";
import { ClientJobsPage } from "../pages/client/ClientJobsPage";
import { ClientProfilePage } from "../pages/client/ClientProfilePage";
import { VehiclePage } from "../pages/client/VehiclePage";
import { ForgotPasswordPage } from "../pages/common/ForgotPasswordPage";
import { LoginPage } from "../pages/common/LoginPage";
import { SignupPage } from "../pages/common/SignupPage";
import { UnauthorizedPage } from "../pages/common/UnauthorizedPage";
import { MechanicDashboardPage } from "../pages/mechanic/MechanicDashboardPage";
import { MechanicJobsPage } from "../pages/mechanic/MechanicJobsPage";
import { ProtectedRoute } from "./ProtectedRoute";

export const AppRouter = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/signup" element={<SignupPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/unauthorized" element={<UnauthorizedPage />} />

    <Route element={<ProtectedRoute allowedRoles={["admin", "client", "mechanic"]} />}>
      <Route element={<DashboardLayout />}>
        <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="jobs" element={<AdminJobsPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="feedback" element={<AdminFeedbackPage />} />
          <Route path="chat" element={<AdminChatPage />} />
        </Route>

        <Route path="/client" element={<ProtectedRoute allowedRoles={["client"]} />}>
          <Route index element={<ClientDashboardPage />} />
          <Route path="profile" element={<ClientProfilePage />} />
          <Route path="vehicles" element={<VehiclePage />} />
          <Route path="book" element={<BookingPage />} />
          <Route path="jobs" element={<ClientJobsPage />} />
          <Route path="bills" element={<BillsPage />} />
          <Route path="chat" element={<ChatPage />} />
        </Route>

        <Route path="/mechanic" element={<ProtectedRoute allowedRoles={["mechanic"]} />}>
          <Route index element={<MechanicDashboardPage />} />
          <Route path="jobs" element={<MechanicJobsPage />} />
        </Route>
      </Route>
    </Route>

    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>
);
