import { useEffect, useState } from "react";
import { getErrorMessage, http } from "../../api/http";

export const BookingPage = () => {
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [vehicleId, setVehicleId] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");
  const [requestedServices, setRequestedServices] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const [vehicleRes, serviceRes] = await Promise.all([
        http.get("/api/vehicles/my"),
        http.get("/api/jobs/service-catalog")
      ]);
      setVehicles(vehicleRes.data.data);
      setServices(serviceRes.data.data);
      if (vehicleRes.data.data[0]) setVehicleId(vehicleRes.data.data[0]._id);
    };
    load();
  }, []);

  const toggleService = (service) => {
    setRequestedServices((prev) =>
      prev.includes(service) ? prev.filter((item) => item !== service) : [...prev, service]
    );
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      if (!requestedServices.length) {
        setError("Please select at least one service");
        return;
      }

      const { data } = await http.post("/api/jobs", {
        vehicleId,
        issueDescription,
        requestedServices,
        specialRequest
      });
      setMessage(data.message);
      setIssueDescription("");
      setSpecialRequest("");
      setRequestedServices([]);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>Book Service Request</h2>
      <form className="card form" onSubmit={onSubmit}>
        <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} required>
          {vehicles.map((vehicle) => (
            <option key={vehicle._id} value={vehicle._id}>
              {vehicle.number} - {vehicle.model}
            </option>
          ))}
        </select>
        <div className="service-grid">
          {services.map((service) => (
            <label key={service} className="service-item">
              <input
                type="checkbox"
                checked={requestedServices.includes(service)}
                onChange={() => toggleService(service)}
              />
              <span>{service}</span>
            </label>
          ))}
        </div>
        <textarea
          placeholder="Describe issue details (optional)"
          value={issueDescription}
          onChange={(e) => setIssueDescription(e.target.value)}
          rows={4}
        />
        <textarea
          placeholder="Special request (optional)"
          value={specialRequest}
          onChange={(e) => setSpecialRequest(e.target.value)}
          rows={3}
        />
        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit">
          Submit Request
        </button>
      </form>
    </section>
  );
};
