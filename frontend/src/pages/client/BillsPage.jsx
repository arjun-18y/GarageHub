import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { StatusBadge } from "../../components/StatusBadge";
import { getErrorMessage, http } from "../../api/http";

export const BillsPage = () => {
  const [bills, setBills] = useState([]);
  const [error, setError] = useState("");

  const columns = [
    { key: "customer", title: "Customer", render: (row) => row.breakdown.customerName },
    { key: "vehicle", title: "Vehicle Number", render: (row) => row.breakdown.vehicleNumber },
    {
      key: "service",
      title: "Service Performed",
      render: (row) => row.breakdown.serviceDetails
    },
    {
      key: "serviceBaseCost",
      title: "Service Cost",
      render: (row) => row.breakdown.serviceBaseCost ?? 0
    },
    { key: "labor", title: "Labor", render: (row) => row.breakdown.laborCharges },
    { key: "spare", title: "Spare Parts", render: (row) => row.breakdown.sparePartsCost },
    { key: "gst", title: "GST", render: (row) => row.GST },
    { key: "total", title: "Total", render: (row) => row.totalAmount },
    {
      key: "status",
      title: "Payment Status",
      render: (row) => <StatusBadge value={row.paymentStatus} />
    },
    {
      key: "action",
      title: "Action",
      render: (row) =>
        row.paymentStatus !== "paid" ? (
          <button className="btn-small" onClick={() => payNow(row.jobId)} type="button">
            Pay Now
          </button>
        ) : (
          "Paid"
        )
    }
  ];

  const loadBills = async () => {
    try {
      const { data } = await http.get("/api/billing");
      setBills(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadBills();
  }, []);

  const payNow = async (jobId) => {
    try {
      await http.post(`/api/jobs/${jobId}/pay`);
      loadBills();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const unpaidBills = bills.filter((bill) => bill.paymentStatus !== "paid");
  const paidBills = bills.filter((bill) => bill.paymentStatus === "paid");

  return (
    <section>
      <h2>Bill Details</h2>
      {error && <p className="error">{error}</p>}
      <h3>Pending Payments</h3>
      <DataTable
        columns={columns}
        rows={unpaidBills}
        empty="No pending bills."
      />
      <h3>Paid Bills</h3>
      <DataTable columns={columns} rows={paidBills} empty="No paid bills yet." />
    </section>
  );
};
