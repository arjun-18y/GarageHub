import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { getErrorMessage, http } from "../../api/http";

export const AdminFeedbackPage = () => {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await http.get("/api/feedback");
        setRows(data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    load();
  }, []);

  return (
    <section>
      <h2>Feedback & Ratings</h2>
      {error && <p className="error">{error}</p>}
      <DataTable
        columns={[
          { key: "client", title: "Client", render: (row) => row.clientId?.name || "-" },
          { key: "rating", title: "Rating" },
          { key: "review", title: "Review" }
        ]}
        rows={rows}
      />
    </section>
  );
};
