import { useEffect, useState } from "react";
import { DataTable } from "../../components/DataTable";
import { getErrorMessage, http } from "../../api/http";

export const InventoryPage = () => {
  const [items, setItems] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    partName: "",
    quantity: 0,
    price: 0,
    supplier: "",
    lowStockThreshold: 10
  });

  const loadInventory = async () => {
    try {
      const [inventoryRes, lowStockRes] = await Promise.all([
        http.get("/api/inventory"),
        http.get("/api/inventory/low-stock")
      ]);
      setItems(inventoryRes.data.data);
      setLowStock(lowStockRes.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      setError("");
      await http.post("/api/inventory", {
        ...form,
        quantity: Number(form.quantity),
        price: Number(form.price),
        lowStockThreshold: Number(form.lowStockThreshold)
      });
      setForm({ partName: "", quantity: 0, price: 0, supplier: "", lowStockThreshold: 10 });
      loadInventory();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <section>
      <h2>Inventory</h2>
      {error && <p className="error">{error}</p>}
      <form className="card form-inline" onSubmit={onSubmit}>
        <input
          placeholder="Part name"
          value={form.partName}
          onChange={(e) => setForm((p) => ({ ...p, partName: e.target.value }))}
          required
        />
        <input
          placeholder="Quantity"
          type="number"
          value={form.quantity}
          onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
          required
        />
        <input
          placeholder="Price"
          type="number"
          value={form.price}
          onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
          required
        />
        <input
          placeholder="Supplier"
          value={form.supplier}
          onChange={(e) => setForm((p) => ({ ...p, supplier: e.target.value }))}
        />
        <button className="btn" type="submit">
          Save
        </button>
      </form>

      <h3>Low Stock Alerts</h3>
      <DataTable
        columns={[
          { key: "partName", title: "Part" },
          { key: "quantity", title: "Qty" },
          { key: "lowStockThreshold", title: "Threshold" }
        ]}
        rows={lowStock}
      />

      <h3>All Inventory</h3>
      <DataTable
        columns={[
          { key: "partName", title: "Part" },
          { key: "quantity", title: "Qty" },
          { key: "price", title: "Price (INR)" },
          { key: "supplier", title: "Supplier" }
        ]}
        rows={items}
      />
    </section>
  );
};
