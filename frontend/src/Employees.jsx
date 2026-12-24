import { useEffect, useState } from "react";
import { api, jsonBody } from "./api";
import { Avatar, PageHeader, SearchBox, Empty, Modal } from "./ui";

const today = () => new Date().toLocaleDateString("en-CA");
const emptyForm = () => ({
  firstName: "", lastName: "", email: "", phone: "",
  salary: "", hireDate: today(), departmentId: "",
});

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [show, setShow] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const load = () => api("/employees").then(setEmployees).catch((e) => setError(e.message));

  useEffect(() => {
    load();
    api("/departments").then(setDepartments).catch((e) => setError(e.message));
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFormError("");
    setShow(true);
  };

  const openEdit = (emp) => {
    setEditingId(emp.id);
    setForm({
      firstName: emp.firstName, lastName: emp.lastName, email: emp.email,
      phone: emp.phone, salary: emp.salary,
      hireDate: emp.hireDate.slice(0, 10), departmentId: emp.departmentId,
    });
    setFormError("");
    setShow(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const body = { ...form, salary: Number(form.salary), departmentId: Number(form.departmentId) };
    if (editingId !== null) body.id = editingId;
    try {
      await api(
        editingId !== null ? `/employees/${editingId}` : "/employees",
        jsonBody(body, editingId !== null ? "PUT" : "POST")
      );
      setShow(false);
      await load();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete ${emp.firstName} ${emp.lastName}? Their login, attendance and leave will be deleted too.`)) return;
    setError("");
    try {
      await api(`/employees/${emp.id}`, { method: "DELETE" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = employees.filter(
    (e) =>
      (!deptFilter || String(e.departmentId) === deptFilter) &&
      (!q || `${e.firstName} ${e.lastName} ${e.email} ${e.phone}`.toLowerCase().includes(q))
  );

  return (
    <div>
      <PageHeader title="Employees" subtitle={`${employees.length} total`}>
        <button className="btn btn-primary" onClick={openAdd}>
          <i className="bi bi-plus-lg me-1"></i>Add Employee
        </button>
      </PageHeader>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white d-flex flex-wrap gap-2 py-3">
          <SearchBox value={search} onChange={setSearch} placeholder="Search name, email, phone" />
          <select className="form-select w-auto" value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Employee</th><th>Phone</th><th>Department</th>
                <th>Salary</th><th>Hired</th><th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <Avatar name={`${emp.firstName} ${emp.lastName}`} />
                      <div>
                        <div className="fw-semibold">{emp.firstName} {emp.lastName}</div>
                        <div className="text-muted small">{emp.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{emp.phone || "—"}</td>
                  <td><span className="badge text-bg-light border">{emp.department?.name}</span></td>
                  <td>{Number(emp.salary).toLocaleString()}</td>
                  <td>{emp.hireDate.slice(0, 10)}</td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-outline-primary me-2" title="Edit"
                      onClick={() => openEdit(emp)}>
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button className="btn btn-sm btn-outline-danger" title="Delete"
                      onClick={() => handleDelete(emp)}>
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <Empty icon="bi-people" text="No employees found." />}
        </div>
      </div>

      <Modal title={editingId !== null ? "Edit Employee" : "Add Employee"}
        show={show} onClose={() => setShow(false)}>
        {formError && <div className="alert alert-danger">{formError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-6">
              <label className="form-label">First name</label>
              <input name="firstName" className="form-control" required
                value={form.firstName} onChange={handleChange} />
            </div>
            <div className="col-6">
              <label className="form-label">Last name</label>
              <input name="lastName" className="form-control" required
                value={form.lastName} onChange={handleChange} />
            </div>
            <div className="col-12">
              <label className="form-label">Email</label>
              <input name="email" type="email" className="form-control" required
                value={form.email} onChange={handleChange} />
            </div>
            <div className="col-6">
              <label className="form-label">Phone</label>
              <input name="phone" className="form-control"
                value={form.phone} onChange={handleChange} />
            </div>
            <div className="col-6">
              <label className="form-label">Salary</label>
              <input name="salary" type="number" min="0" className="form-control" required
                value={form.salary} onChange={handleChange} />
            </div>
            <div className="col-6">
              <label className="form-label">Hire date</label>
              <input name="hireDate" type="date" className="form-control" required
                value={form.hireDate} onChange={handleChange} />
            </div>
            <div className="col-6">
              <label className="form-label">Department</label>
              <select name="departmentId" className="form-select" required
                value={form.departmentId} onChange={handleChange}>
                <option value="">Select...</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-light" onClick={() => setShow(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">
              {editingId !== null ? "Save changes" : "Add employee"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Employees;