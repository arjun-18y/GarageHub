import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleNav = {
  admin: [
    { to: "/admin", label: "Dashboard" },
    { to: "/admin/jobs", label: "Jobs" },
    { to: "/admin/inventory", label: "Inventory" },
    { to: "/admin/reports", label: "Reports" },
    { to: "/admin/feedback", label: "Feedback" },
    { to: "/admin/chat", label: "Chat" }
  ],
  client: [
    { to: "/client", label: "Dashboard" },
    { to: "/client/profile", label: "Profile" },
    { to: "/client/vehicles", label: "Vehicles" },
    { to: "/client/book", label: "Book Service" },
    { to: "/client/jobs", label: "Service History" },
    { to: "/client/bills", label: "Bills" },
    { to: "/client/chat", label: "Chat" }
  ],
  mechanic: [
    { to: "/mechanic", label: "Dashboard" },
    { to: "/mechanic/jobs", label: "Assigned Jobs" }
  ]
};

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navItems = roleNav[user?.role] || [];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-wrap">
          <h1>GarageHub</h1>
          <span className="role-chip">{user?.role}</span>
        </div>
        <p className="muted user-name">{user?.name}</p>
        <nav className="side-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === `/${user?.role}`}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="btn btn-danger" onClick={logout}>
          Logout
        </button>
      </aside>
      <main className="main-content">
        <div className="page-shell">
        <Outlet />
        </div>
      </main>
    </div>
  );
};
