import { useEffect, useState } from "react";
import { getErrorMessage, http } from "../../api/http";

export const ClientProfilePage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: ""
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await http.get("/api/users/me");
        setForm({
          name: data.data.name || "",
          email: data.data.email || "",
          phone: data.data.phone || ""
        });
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    loadProfile();
  }, []);

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      const { data } = await http.put("/api/users/me", {
        name: form.name,
        phone: form.phone
      });
      setMessage(data.message || "Profile updated");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>My Profile</h2>
      <form className="card form" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Full name"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          required
        />
        <input type="email" value={form.email} disabled />
        <input
          type="text"
          placeholder="Phone number"
          value={form.phone}
          onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
        />
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">
          Save Profile
        </button>
      </form>
    </section>
  );
};
