import { useEffect, useState } from "react";
import { StatCard } from "../../components/StatCard";
import { StatusBadge } from "../../components/StatusBadge";
import { getErrorMessage, http } from "../../api/http";

export const MechanicDashboardPage = () => {
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("free");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await http.get("/api/jobs");
      setJobs(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onStatusChange = async (nextStatus) => {
    try {
      await http.patch("/api/users/mechanic/status", { status: nextStatus });
      setStatus(nextStatus);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>Mechanic Dashboard</h2>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        <StatCard label="Assigned Jobs" value={jobs.length} />
        <StatCard
          label="Completed Jobs"
          value={jobs.filter((job) => job.status === "completed").length}
        />
      </div>

      <div className="card">
        <h3>Availability</h3>
        <p>
          Current status: <StatusBadge value={status} />
        </p>
        <div className="row-actions">
          {["on_work", "free", "on_leave"].map((item) => (
            <button
              key={item}
              type="button"
              className={`btn-small ${status === item ? "active" : ""}`}
              onClick={() => onStatusChange(item)}
            >
              {item.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
