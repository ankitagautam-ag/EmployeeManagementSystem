import { useEffect, useState } from "react";
import { api, jsonBody } from "./api";
import { PageHeader, Empty, Modal } from "./ui";

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: "", location: "" });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const load = () =>
    Promise.all([api("/departments"), api("/employees")])
      .then(([d, e]) => { setDepartments(d); setEmployees(e); })
      .catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm({ name: "", location: "" });
    setFormError("");
    setShow(true);
  };

  const openEdit = (d) => {
    setEditingId(d.id);
    setForm({ name: d.name, location: d.location });
    setFormError("");
    setShow(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const editing = editingId !== null;
    try {
      await api(
        editing ? `/departments/${editingId}` : "/departments",
        jsonBody(editing ? { ...form, id: editingId } : form, editing ? "PUT" : "POST")
      );
      setShow(false);
      await load();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDelete = async (d) => {
    if (!window.confirm(`Delete the ${d.name} department?`)) return;
    setError("");
    try {
      await api(`/departments/${d.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const countFor = (id) => employees.filter((e) => e.departmentId === id).length;

  return (
    <div>
      <PageHeader title="Departments" subtitle={`${departments.length} total`}>
        <button className="btn btn-primary" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1"></i>Add Department
        </button>
      </PageHeader>

      {error && <div className="alert alert-danger">{error}</div>}

      {departments.length === 0 ? (
        <Empty icon="bi-building" text="No departments yet." />
      ) : (
        <div className="row g-3">
          {departments.map((d) => (
            <div className="col-md-6 col-xl-4" key={d.id}>
              <div className="card shadow-sm border-0 h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="fs-3 p-3 rounded-3 text-primary bg-primary-subtle lh-1">
                      <i className="bi bi-building"></i>
                    </div>
                    <div>
                      <button className="btn btn-sm btn-outline-primary me-2" title="Edit"
                        onClick={() => openEdit(d)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" title="Delete"
                        onClick={() => handleDelete(d)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                  <h5 className="mt-3 mb-1">{d.name}</h5>
                  <div className="text-muted">
                    <i className="bi bi-geo-alt me-1"></i>{d.location || "No location"}
                  </div>
                  <hr />
                  <span className="badge text-bg-light border">
                    <i className="bi bi-people me-1"></i>{countFor(d.id)} employees
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal title={editingId !== null ? "Edit Department" : "Add Department"}
        show={show} onClose={() => setShow(false)}>
        {formError && <div className="alert alert-danger">{formError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input className="form-control" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="mb-3">
            <label className="form-label">Location</label>
            <input className="form-control" required value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-light" onClick={() => setShow(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editingId !== null ? "Save changes" : "Add department"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Departments;