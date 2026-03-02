import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const roles = ["client", "admin", "mechanic"];

export const SignupPage = () => {
  const navigate = useNavigate();
  const { signup, authError } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "client"
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    const ok = await signup(form);
    if (!ok) return;
    const nextUser = JSON.parse(localStorage.getItem("garagehub_user"));
    navigate(`/${nextUser.role}`);
  };

  return (
    <div className="auth-shell">
      <form className="card form" onSubmit={onSubmit}>
        <h2>Create account</h2>
        <input
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
          required
        />
        <input
          type="text"
          placeholder="Phone number (optional)"
          value={form.phone}
          onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
        />
        <select
          value={form.role}
          onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
        >
          {roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
        {authError && <p className="error">{authError}</p>}
        <button className="btn" type="submit">
          Signup
        </button>
        <p>
          Existing user? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
};
