import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { StatusBadge } from "../../components/StatusBadge";
import { getErrorMessage, http } from "../../api/http";

export const MechanicJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [partSelectionByJob, setPartSelectionByJob] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = async () => {
    try {
      const [jobsRes, inventoryRes] = await Promise.all([http.get("/api/jobs"), http.get("/api/inventory")]);
      const nextJobs = jobsRes.data.data;
      const nextInventory = inventoryRes.data.data;
      setJobs(nextJobs);
      setInventory(nextInventory);
      setPartSelectionByJob((prev) => {
        const next = { ...prev };
        nextJobs.forEach((job) => {
          if (!next[job._id]) {
            next[job._id] = {
              inventoryId: nextInventory[0]?._id || "",
              quantity: 1
            };
          }
        });
        return next;
      });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (jobId, status) => {
    try {
      setError("");
      setMessage("");
      await http.patch(`/api/jobs/${jobId}/status`, { status });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const addSparePart = async (jobId) => {
    try {
      setError("");
      const selected = partSelectionByJob[jobId];
      if (!selected?.inventoryId) {
        setError("Select a spare part first");
        return;
      }
      await http.patch(`/api/jobs/${jobId}/spare-parts`, {
        inventoryId: selected.inventoryId,
        quantity: Number(selected.quantity)
      });
      setMessage("Spare part usage updated");
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>Assigned Jobs</h2>
      <p className="muted">Only mechanics can add spare parts used for their assigned jobs.</p>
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
          {
            key: "action",
            title: "Action",
            render: (row) => (
              <div className="row-actions">
                <button type="button" className="btn-small" onClick={() => updateStatus(row._id, "in_progress")}>
                  In Progress
                </button>
                <button type="button" className="btn-small" onClick={() => updateStatus(row._id, "awaiting_parts")}>
                  Awaiting Parts
                </button>
                <button type="button" className="btn-small active" onClick={() => updateStatus(row._id, "completed")}>
                  Complete
                </button>
                <select
                  value={partSelectionByJob[row._id]?.inventoryId || ""}
                  onChange={(e) =>
                    setPartSelectionByJob((prev) => ({
                      ...prev,
                      [row._id]: {
                        ...(prev[row._id] || {}),
                        inventoryId: e.target.value
                      }
                    }))
                  }
                >
                  <option value="">Select spare part</option>
                  {inventory.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.partName} (Stock: {item.quantity})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={partSelectionByJob[row._id]?.quantity || 1}
                  onChange={(e) =>
                    setPartSelectionByJob((prev) => ({
                      ...prev,
                      [row._id]: {
                        ...(prev[row._id] || {}),
                        quantity: e.target.value
                      }
                    }))
                  }
                  placeholder="Qty"
                />
                <button type="button" className="btn-small" onClick={() => addSparePart(row._id)}>
                  Add Spare Part
                </button>
              </div>
            )
          }
        ]}
        rows={jobs}
      />
    </section>
  );
};
