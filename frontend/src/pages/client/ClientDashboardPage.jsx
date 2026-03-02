import { useEffect, useState } from "react";
import { StatCard } from "../../components/StatCard";
import { getErrorMessage, http } from "../../api/http";

export const ClientDashboardPage = () => {
  const [stats, setStats] = useState({
    vehicles: 0,
    totalJobs: 0,
    completed: 0,
    pendingPayments: 0
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [vehiclesRes, jobsRes] = await Promise.all([http.get("/api/vehicles/my"), http.get("/api/jobs")]);
        const jobs = jobsRes.data.data;
        setStats({
          vehicles: vehiclesRes.data.data.length,
          totalJobs: jobs.length,
          completed: jobs.filter((job) => job.status === "completed").length,
          pendingPayments: jobs.filter((job) => job.paymentStatus === "pending").length
        });
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    load();
  }, []);

  if (error) return <p className="error">{error}</p>;

  return (
    <section>
      <h2>Client Dashboard</h2>
      <div className="grid">
        <StatCard label="My Vehicles" value={stats.vehicles} />
        <StatCard label="Total Service Requests" value={stats.totalJobs} />
        <StatCard label="Completed Services" value={stats.completed} />
        <StatCard label="Pending Payments" value={stats.pendingPayments} />
      </div>
    </section>
  );
};
