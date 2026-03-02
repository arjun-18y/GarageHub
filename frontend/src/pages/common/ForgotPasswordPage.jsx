import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage, http } from "../../api/http";

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      const { data } = await http.post("/api/auth/forgot-password", { email });
      setMessage(data.message);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="auth-shell">
      <form className="card form" onSubmit={onSubmit}>
        <h2>Forgot Password</h2>
        <input
          type="email"
          placeholder="Registered email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">
          Send reset token
        </button>
        <p>
          <Link to="/login">Back to login</Link>
        </p>
      </form>
    </div>
  );
};
