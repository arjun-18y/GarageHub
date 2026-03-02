import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { StatusBadge } from "../../components/StatusBadge";
import { getErrorMessage, http } from "../../api/http";

export const ClientJobsPage = () => {
  const [rows, setRows] = useState([]);
  const [feedbackByJob, setFeedbackByJob] = useState({});
  const [activeJob, setActiveJob] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, review: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [jobsRes, feedbackRes] = await Promise.all([http.get("/api/jobs"), http.get("/api/feedback")]);
        setRows(jobsRes.data.data);
        const map = {};
        feedbackRes.data.data.forEach((item) => {
          const jobId = item.jobId?._id || item.jobId;
          if (jobId) map[jobId] = item;
        });
        setFeedbackByJob(map);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    load();
  }, []);

  const openFeedbackModal = (job) => {
    setActiveJob(job);
    setFeedbackForm({ rating: 5, review: "" });
    setError("");
    setMessage("");
  };

  const closeFeedbackModal = () => {
    setActiveJob(null);
  };

  const submitFeedback = async (event) => {
    event.preventDefault();
    if (!activeJob) return;
    try {
      setError("");
      const { data } = await http.post("/api/feedback", {
        jobId: activeJob._id,
        rating: Number(feedbackForm.rating),
        review: feedbackForm.review
      });
      setFeedbackByJob((prev) => ({
        ...prev,
        [activeJob._id]: {
          jobId: activeJob._id,
          rating: Number(feedbackForm.rating),
          review: feedbackForm.review
        }
      }));
      setMessage(data.message || "Feedback submitted");
      closeFeedbackModal();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>Service History</h2>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      <DataTable
        columns={[
          { key: "vehicle", title: "Vehicle", render: (row) => row.vehicleId?.number || "-" },
          {
            key: "requestedServices",
            title: "Services",
            render: (row) => (row.requestedServices?.length ? row.requestedServices.join(", ") : "-")
          },
          { key: "issueDescription", title: "Issue" },
          { key: "status", title: "Status", render: (row) => <StatusBadge value={row.status} /> },
          { key: "paymentStatus", title: "Payment", render: (row) => <StatusBadge value={row.paymentStatus} /> },
          {
            key: "feedback",
            title: "Feedback",
            render: (row) => {
              const alreadyGiven = Boolean(feedbackByJob[row._id]);
              if (alreadyGiven) return <StatusBadge value="submitted" />;
              if (row.status !== "completed") return <span className="muted">Available after completion</span>;

              return (
                <button className="btn-small active" type="button" onClick={() => openFeedbackModal(row)}>
                  Give Feedback
                </button>
              );
            }
          }
        ]}
        rows={rows}
      />

      {activeJob && (
        <div className="modal-backdrop" onClick={closeFeedbackModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Feedback for Job</h3>
            <p className="muted">
              Vehicle: {activeJob.vehicleId?.number || "-"} | Services:{" "}
              {activeJob.requestedServices?.join(", ") || "-"}
            </p>
            <form className="form" onSubmit={submitFeedback}>
              <label>
                Rating
                <div className="star-row">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`star-btn ${Number(feedbackForm.rating) >= star ? "active" : ""}`}
                      onClick={() =>
                        setFeedbackForm((prev) => ({
                          ...prev,
                          rating: star
                        }))
                      }
                      aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </label>
              <label>
                Review
                <textarea
                  rows={4}
                  value={feedbackForm.review}
                  onChange={(e) =>
                    setFeedbackForm((prev) => ({
                      ...prev,
                      review: e.target.value
                    }))
                  }
                  placeholder="Share your experience"
                />
              </label>
              <div className="row-actions">
                <button className="btn" type="submit">
                  Submit
                </button>
                <button className="btn-small" type="button" onClick={closeFeedbackModal}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
