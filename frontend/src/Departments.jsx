import { useEffect, useState } from "react";
import { authFetch } from "./api";

const API_URL = "https://localhost:7107/api/departments";
const emptyForm = { name: "", location: "" };

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    authFetch(API_URL)
      .then((res) => res.json())
      .then(setDepartments)
      .catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);

  const reset = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const send = async (url, options) => {
    setError("");
    try {
      const res = await authFetch(url, options);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Request failed: ${res.status}`);
      }
      reset();
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const editing = editingId !== null;
    send(editing ? `${API_URL}/${editingId}` : API_URL, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing ? { ...form, id: editingId } : form),
    });
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this department?"))
      send(`${API_URL}/${id}`, { method: "DELETE" });
  };

  return (
    <div>
      <h1>Departments</h1>
      {error && <p>{error}</p>}

      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={form.name} required
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Location" value={form.location} required
          onChange={(e) => setForm({ ...form, location: e.target.value })} />
        <button type="submit">{editingId !== null ? "Update" : "Add"}</button>
        {editingId !== null && (
          <button type="button" onClick={reset}>Cancel</button>
        )}
      </form>

      <table style={{ margin: "20px auto" }} cellPadding="8">
        <thead>
          <tr><th>Name</th><th>Location</th><th>Action</th></tr>
        </thead>
        <tbody>
          {departments.map((d) => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.location}</td>
              <td>
                <button onClick={() => {
                  setEditingId(d.id);
                  setForm({ name: d.name, location: d.location });
                }}>Edit</button>{" "}
                <button onClick={() => handleDelete(d.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Departments;