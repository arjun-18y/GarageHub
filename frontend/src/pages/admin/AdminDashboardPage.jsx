import { useEffect, useState } from "react";
import { http, getErrorMessage } from "../../api/http";
import { StatCard } from "../../components/StatCard";

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await http.get("/api/users/admin/dashboard");
        setData(res.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    fetchDashboard();
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p>Loading dashboard...</p>;

  return (
    <>
      <h2>Admin Dashboard</h2>
      <section className="grid">
        <StatCard label="Total Vehicles" value={data.totalVehicles} />
        <StatCard label="Active Jobs" value={data.activeJobs} />
        <StatCard label="Completed Jobs" value={data.completedJobs} />
        <StatCard label="Revenue (INR)" value={data.revenueSummary} />
        <StatCard label="Workers on Work" value={data.workersOnWork} />
        <StatCard label="Workers Free" value={data.workersFree} />
        <StatCard label="Workers on Leave" value={data.workersOnLeave} />
      </section>
    </>
  );
};
