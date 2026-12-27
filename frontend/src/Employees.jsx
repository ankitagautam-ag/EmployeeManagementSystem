import { useEffect, useState } from "react";
import { api, jsonBody } from "./api";
import { Avatar, PageHeader, SearchBox, Empty, Modal } from "./ui";

const today = () => new Date().toLocaleDateString("en-CA");
const emptyForm = () => ({
  firstName: "", lastName: "", email: "", phone: "",
  salary: "", hireDate: today(), departmentId: "", password: "",
});

const randomPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(8));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("") + "@1";
};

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
  const [notice, setNotice] = useState(null); // login details to share

  const [resetFor, setResetFor] = useState(null);
  const [resetPassword, setResetPassword] = useState("");
  const [resetError, setResetError] = useState("");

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
      hireDate: emp.hireDate.slice(0, 10), departmentId: emp.departmentId, password: "",
    });
    setFormError("");
    setShow(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const { password, ...rest } = form;
    const body = { ...rest, salary: Number(form.salary), departmentId: Number(form.departmentId) };
    const editing = editingId !== null;
    if (editing) body.id = editingId;
    else body.password = password;

    try {
      await api(
        editing ? `/employees/${editingId}` : "/employees",
        jsonBody(body, editing ? "PUT" : "POST")
      );
      setShow(false);
      if (!editing) {
        setNotice({
          title: "Employee added",
          name: `${form.firstName} ${form.lastName}`,
          email: form.email.trim().toLowerCase(),
          password,
        });
      }
      await load();
    } catch (err) {
      setFormError(err.message);
    }
  };

  const openReset = (emp) => {
    setResetFor(emp);
    setResetPassword("");
    setResetError("");
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setResetError("");
    try {
      await api(`/employees/${resetFor.id}/reset-password`,
        jsonBody({ newPassword: resetPassword }, "PUT"));
      setNotice({
        title: "Password reset",
        name: `${resetFor.firstName} ${resetFor.lastName}`,
        email: resetFor.email,
        password: resetPassword,
      });
      setResetFor(null);
    } catch (err) {
      setResetError(err.message);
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

      {notice && (
        <div className="alert alert-success alert-dismissible">
          <b>{notice.title}: {notice.name}</b>
          <div className="mt-2">Give these login details to the employee:</div>
          <div>Email: <b>{notice.email}</b></div>
          <div>Password: <b>{notice.password}</b></div>
          <div className="small mt-1">This password is shown only now. The employee can change it after logging in.</div>
          <button type="button" className="btn-close" onClick={() => setNotice(null)}></button>
        </div>
      )}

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
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-secondary me-2" title="Reset password"
                      onClick={() => openReset(emp)}>
                      <i className="bi bi-key"></i>
                    </button>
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
              <label className="form-label">Email (also the login email)</label>
              <input name="email" type="email" className="form-control" required
                value={form.email} onChange={handleChange} />
            </div>
            {editingId === null && (
              <div className="col-12">
                <label className="form-label">Login password</label>
                <div className="input-group">
                  <input name="password" className="form-control" required minLength={6}
                    value={form.password} onChange={handleChange} />
                  <button type="button" className="btn btn-outline-secondary"
                    onClick={() => setForm({ ...form, password: randomPassword() })}>
                    Generate
                  </button>
                </div>
                <div className="form-text">At least 6 characters. You will give this to the employee.</div>
              </div>
            )}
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

      <Modal title={resetFor ? `Reset password: ${resetFor.firstName} ${resetFor.lastName}` : ""}
        show={!!resetFor} onClose={() => setResetFor(null)}>
        {resetError && <div className="alert alert-danger">{resetError}</div>}
        <form onSubmit={handleReset}>
          <label className="form-label">New password</label>
          <div className="input-group">
            <input className="form-control" required minLength={6}
              value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} />
            <button type="button" className="btn btn-outline-secondary"
              onClick={() => setResetPassword(randomPassword())}>
              Generate
            </button>
          </div>
          <div className="form-text">
            At least 6 characters. If this employee had no login yet, one is created with their email.
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-light" onClick={() => setResetFor(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Set password</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Employees;