import { useState } from "react";
import { getErrorMessage, http } from "../../api/http";

export const ClientFeedbackPage = () => {
  const [form, setForm] = useState({ jobId: "", rating: 5, review: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      const { data } = await http.post("/api/feedback", {
        ...form,
        rating: Number(form.rating)
      });
      setMessage(data.message);
      setForm({ jobId: "", rating: 5, review: "" });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>Give Feedback</h2>
      <form className="card form" onSubmit={onSubmit}>
        <input
          placeholder="Completed Job ID"
          value={form.jobId}
          onChange={(e) => setForm((p) => ({ ...p, jobId: e.target.value }))}
          required
        />
        <input
          type="number"
          min="1"
          max="5"
          value={form.rating}
          onChange={(e) => setForm((p) => ({ ...p, rating: e.target.value }))}
          required
        />
        <textarea
          rows={4}
          placeholder="Review"
          value={form.review}
          onChange={(e) => setForm((p) => ({ ...p, review: e.target.value }))}
        />
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">
          Submit Feedback
        </button>
      </form>
    </section>
  );
};
