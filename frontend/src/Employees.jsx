import { useEffect, useState } from "react";

const API_URL = "https://localhost:7107/api";

const emptyForm = {
  firstName: "", lastName: "", email: "", phone: "",
  salary: "", hireDate: "", departmentId: "",
};

const fields = [
  ["firstName", "First name", "text"],
  ["lastName", "Last name", "text"],
  ["email", "Email", "email"],
  ["phone", "Phone", "tel"],
  ["salary", "Salary", "number"],
  ["hireDate", "Hire date", "date"],
];

async function request(path, options) {
  const res = await fetch(`${API_URL}${path}`, options);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.status === 204 ? null : res.json();
}

function App() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const showError = (err) => setError(err.message);
  const loadEmployees = () =>
    request("/employees").then(setEmployees).catch(showError);

  useEffect(() => {
    loadEmployees();
    request("/departments").then(setDepartments).catch(showError);
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (emp) => {
    setEditingId(emp.id);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      phone: emp.phone,
      salary: emp.salary,
      hireDate: emp.hireDate.slice(0, 10),
      departmentId: emp.departmentId,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const employee = {
      ...form,
      salary: Number(form.salary),
      departmentId: Number(form.departmentId),
    };
    if (editingId !== null) employee.id = editingId;

    try {
      await request(editingId !== null ? `/employees/${editingId}` : "/employees", {
        method: editingId !== null ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(employee),
      });
      resetForm();
      await loadEmployees();
    } catch (err) {
      showError(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this employee?")) return;
    setError("");
    try {
      await request(`/employees/${id}`, { method: "DELETE" });
      if (id === editingId) resetForm();
      await loadEmployees();
    } catch (err) {
      showError(err);
    }
  };

  return (
    <div>
      <h1>Employees</h1>
      {error && <p>{error}</p>}

      <form onSubmit={handleSubmit}>
        {fields.map(([name, label, type]) => (
          <input key={name} name={name} type={type} placeholder={label}
            aria-label={label} title={label}
            value={form[name]} onChange={handleChange} required />
        ))}
        <select name="departmentId" value={form.departmentId}
          onChange={handleChange} required>
          <option value="">Select department</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <button type="submit">
          {editingId !== null ? "Update Employee" : "Add Employee"}
        </button>
        {editingId !== null && (
          <button type="button" onClick={resetForm}>Cancel</button>
        )}
      </form>

      <table style={{ margin: "20px auto" }} cellPadding="8">
        <thead>
          <tr>
            <th>Name</th><th>Email</th><th>Department</th>
            <th>Salary</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id}>
              <td>{emp.firstName} {emp.lastName}</td>
              <td>{emp.email}</td>
              <td>{emp.department?.name}</td>
              <td>{emp.salary}</td>
              <td>
                <button onClick={() => handleEdit(emp)}>Edit</button>{" "}
                <button onClick={() => handleDelete(emp.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;