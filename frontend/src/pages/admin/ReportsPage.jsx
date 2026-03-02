import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from "chart.js";
import { getErrorMessage, http } from "../../api/http";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export const ReportsPage = () => {
  const [daily, setDaily] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [dailyRes, monthlyRes] = await Promise.all([
          http.get("/api/users/admin/reports/daily"),
          http.get("/api/users/admin/reports/monthly")
        ]);
        setDaily(dailyRes.data.data);
        setMonthly(monthlyRes.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    load();
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!daily || !monthly) return <p>Loading reports...</p>;

  const chartData = {
    labels: ["Daily", "Monthly"],
    datasets: [
      {
        label: "Total Jobs",
        data: [daily.totalJobs, monthly.totalJobs],
        backgroundColor: "#2b6cb0"
      },
      {
        label: "Completed Jobs",
        data: [daily.completedJobs, monthly.completedJobs],
        backgroundColor: "#2f855a"
      },
      {
        label: "Revenue",
        data: [daily.revenue, monthly.revenue],
        backgroundColor: "#dd6b20"
      }
    ]
  };

  return (
    <section>
      <h2>Reports</h2>
      <div className="card">
        <Bar data={chartData} />
      </div>
    </section>
  );
};
