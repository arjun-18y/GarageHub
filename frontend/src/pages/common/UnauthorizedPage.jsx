import { Link } from "react-router-dom";

export const UnauthorizedPage = () => (
  <div className="center-screen">
    <div className="card">
      <h2>Unauthorized</h2>
      <p>You do not have permission to access this page.</p>
      <Link className="btn" to="/login">
        Go to Login
      </Link>
    </div>
  </div>
);
