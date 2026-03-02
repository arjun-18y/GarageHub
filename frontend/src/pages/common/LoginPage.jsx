import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export const LoginPage = () => {
  const { login, authError, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  useEffect(() => {
    if (user) navigate(`/${user.role}`, { replace: true });
  }, [user, navigate]);

  const onSubmit = async (event) => {
    event.preventDefault();
    const ok = await login(form);
    if (!ok) return;

    const nextUser = JSON.parse(localStorage.getItem("garagehub_user"));
    navigate(`/${nextUser.role}`);
  };

  return (
    <div className="auth-shell">
      <form className="card form" onSubmit={onSubmit}>
        <h2>Login</h2>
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
        {authError && <p className="error">{authError}</p>}
        <button className="btn" type="submit">
          Login
        </button>
        <p>
          New user? <Link to="/signup">Create account</Link>
        </p>
        <p>
          Forgot password? <Link to="/forgot-password">Reset</Link>
        </p>
      </form>
    </div>
  );
};
