import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { getErrorMessage, http } from "../../api/http";

export const VehiclePage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    model: "",
    number: "",
    kmTravelled: 0
  });

  const loadVehicles = async () => {
    try {
      const { data } = await http.get("/api/vehicles/my");
      setVehicles(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      await http.post("/api/vehicles", {
        ...form,
        kmTravelled: Number(form.kmTravelled)
      });
      setForm({ model: "", number: "", kmTravelled: 0 });
      loadVehicles();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>My Vehicles</h2>
      {error && <p className="error">{error}</p>}
      <form className="card form-inline" onSubmit={onSubmit}>
        <input
          placeholder="Car model"
          value={form.model}
          onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
          required
        />
        <input
          placeholder="Car number"
          value={form.number}
          onChange={(e) => setForm((p) => ({ ...p, number: e.target.value }))}
          required
        />
        <input
          type="number"
          placeholder="KM travelled"
          value={form.kmTravelled}
          onChange={(e) => setForm((p) => ({ ...p, kmTravelled: e.target.value }))}
          required
        />
        <button className="btn" type="submit">
          Add Vehicle
        </button>
      </form>

      <DataTable
        columns={[
          { key: "model", title: "Model" },
          { key: "number", title: "Number" },
          { key: "kmTravelled", title: "KM Travelled" }
        ]}
        rows={vehicles}
      />
    </section>
  );
};
