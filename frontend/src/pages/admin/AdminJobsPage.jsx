import { useEffect, useMemo, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { StatusBadge } from "../../components/StatusBadge";
import { getErrorMessage, http } from "../../api/http";

export const AdminJobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [laborByJob, setLaborByJob] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [filters, setFilters] = useState({
    status: "all",
    assignment: "all",
    mechanicId: "all",
    service: "all",
    search: ""
  });

  const loadData = async () => {
    try {
      const [jobsRes, mechanicsRes] = await Promise.all([
        http.get("/api/jobs"),
        http.get("/api/users/mechanics")
      ]);
      const nextJobs = jobsRes.data.data;
      setJobs(nextJobs);
      setMechanics(mechanicsRes.data.data);
      setLaborByJob((prev) => {
        const updated = { ...prev };
        nextJobs.forEach((job) => {
          if (updated[job._id] === undefined) {
            updated[job._id] = job.laborCost || 500;
          }
        });
        return updated;
      });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDecision = async (jobId, status) => {
    try {
      setError("");
      setMessage("");
      await http.patch(`/api/jobs/${jobId}/decision`, { status });
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAssign = async (jobId, mechanicId) => {
    if (!mechanicId) return;
    try {
      setError("");
      setMessage("");
      await http.patch(`/api/jobs/${jobId}/assign`, { mechanicId });
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleStatus = async (jobId, status) => {
    try {
      setError("");
      setMessage("");
      await http.patch(`/api/jobs/${jobId}/status`, { status });
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleLaborSave = async (jobId) => {
    try {
      setError("");
      const laborCost = Number(laborByJob[jobId] ?? 500);
      await http.patch(`/api/jobs/${jobId}/labor`, { laborCost });
      setMessage(`Labor cost saved at INR ${laborCost}`);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleGenerateBill = async (jobId) => {
    try {
      setError("");
      const { data } = await http.post(`/api/billing/${jobId}/generate`);
      setMessage(data.message || "Bill generated");
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const availableServices = useMemo(() => {
    const serviceSet = new Set();
    jobs.forEach((job) => {
      (job.requestedServices || []).forEach((service) => serviceSet.add(service));
    });
    return Array.from(serviceSet).sort();
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (filters.status !== "all" && job.status !== filters.status) return false;

      if (filters.assignment === "assigned" && !job.mechanicId) return false;
      if (filters.assignment === "unassigned" && job.mechanicId) return false;

      if (filters.mechanicId !== "all" && job.mechanicId?._id !== filters.mechanicId) return false;

      if (filters.service !== "all" && !(job.requestedServices || []).includes(filters.service)) return false;

      const search = filters.search.trim().toLowerCase();
      if (!search) return true;

      const haystack = [
        job.vehicleId?.number,
        job.clientId?.name,
        job.issueDescription,
        ...(job.requestedServices || [])
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(search);
    });
  }, [jobs, filters]);

  const resetFilters = () => {
    setFilters({
      status: "all",
      assignment: "all",
      mechanicId: "all",
      service: "all",
      search: ""
    });
  };

  return (
    <div>
      <h2>Jobs Management</h2>
      <p className="muted">Labor default is INR 500. GST is fixed at 18% during bill generation.</p>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      <div className="card filter-toolbar">
        <select
          value={filters.status}
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="in_progress">In Progress</option>
          <option value="awaiting_parts">Awaiting Parts</option>
          <option value="completed">Completed</option>
          <option value="declined">Declined</option>
        </select>
        <select
          value={filters.assignment}
          onChange={(e) => setFilters((prev) => ({ ...prev, assignment: e.target.value }))}
        >
          <option value="all">All Assignment</option>
          <option value="assigned">Assigned</option>
          <option value="unassigned">Unassigned</option>
        </select>
        <select
          value={filters.mechanicId}
          onChange={(e) => setFilters((prev) => ({ ...prev, mechanicId: e.target.value }))}
        >
          <option value="all">All Mechanics</option>
          {mechanics.map((mech) => (
            <option key={mech._id} value={mech._id}>
              {mech.name}
            </option>
          ))}
        </select>
        <select
          value={filters.service}
          onChange={(e) => setFilters((prev) => ({ ...prev, service: e.target.value }))}
        >
          <option value="all">All Services</option>
          {availableServices.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search vehicle/client/issue"
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
        />
        <button className="btn-small" type="button" onClick={resetFilters}>
          Reset Filters
        </button>
      </div>
      <p className="muted">Showing {filteredJobs.length} of {jobs.length} jobs.</p>
      <DataTable
        columns={[
          { key: "vehicle", title: "Vehicle", render: (row) => row.vehicleId?.number || "-" },
          { key: "client", title: "Client", render: (row) => row.clientId?.name || "-" },
          {
            key: "requestedServices",
            title: "Services",
            render: (row) => (row.requestedServices?.length ? row.requestedServices.join(", ") : "-")
          },
          { key: "issue", title: "Issue", render: (row) => row.issueDescription },
          { key: "status", title: "Status", render: (row) => <StatusBadge value={row.status} /> },
          {
            key: "action",
            title: "Actions",
            render: (row) => (
              <div className="row-actions">
                <button className="btn-small" onClick={() => handleDecision(row._id, "accepted")} type="button">
                  Accept
                </button>
                <button className="btn-small danger" onClick={() => handleDecision(row._id, "declined")} type="button">
                  Decline
                </button>
                <select onChange={(e) => handleAssign(row._id, e.target.value)} defaultValue="">
                  <option value="">Assign Mechanic</option>
                  {mechanics.map((mech) => (
                    <option key={mech._id} value={mech._id}>
                      {mech.name}
                    </option>
                  ))}
                </select>
                <select onChange={(e) => handleStatus(row._id, e.target.value)} defaultValue="">
                  <option value="">Update status</option>
                  <option value="in_progress">In Progress</option>
                  <option value="awaiting_parts">Awaiting Parts</option>
                  <option value="completed">Completed</option>
                </select>
                <input
                  type="number"
                  min="0"
                  value={laborByJob[row._id] ?? 500}
                  onChange={(e) =>
                    setLaborByJob((prev) => ({
                      ...prev,
                      [row._id]: e.target.value
                    }))
                  }
                  placeholder="Labor"
                />
                <button className="btn-small" onClick={() => handleLaborSave(row._id)} type="button">
                  Save Labor
                </button>
                <button className="btn-small active" onClick={() => handleGenerateBill(row._id)} type="button">
                  Generate Bill
                </button>
              </div>
            )
          }
        ]}
        rows={filteredJobs}
      />
    </div>
  );
};
