import { useEffect, useState } from "react";
import { API_URL, jsonBody } from "./api";

const empty = {
  firstName: "", lastName: "", email: "", phone: "", password: "", departmentId: "",
};

function Register({ onSwitch }) {
  const [form, setForm] = useState(empty);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/departments`)
      .then((r) => r.json())
      .then(setDepartments)
      .catch((err) => setError(err.message));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_URL}/auth/register`,
        jsonBody({ ...form, departmentId: Number(form.departmentId) }));
      if (!res.ok) throw new Error((await res.text()) || "Registration failed");
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
  };

  if (done)
    return (
      <div className="text-center">
        <h2 className="h4 mb-3">Registered!</h2>
        <button className="btn btn-primary" onClick={onSwitch}>Go to login</button>
      </div>
    );

  return (
    <div>
      <h2 className="h4 text-center mb-4">Create account</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="row g-2 mb-2">
          <div className="col">
            <input name="firstName" className="form-control" placeholder="First name" required
              value={form.firstName} onChange={handleChange} />
          </div>
          <div className="col">
            <input name="lastName" className="form-control" placeholder="Last name" required
              value={form.lastName} onChange={handleChange} />
          </div>
        </div>
        <input name="email" type="email" className="form-control mb-2" placeholder="Email" required
          value={form.email} onChange={handleChange} />
        <input name="phone" className="form-control mb-2" placeholder="Phone"
          value={form.phone} onChange={handleChange} />
        <input name="password" type="password" className="form-control mb-2"
          placeholder="Password (min 6)" required
          value={form.password} onChange={handleChange} />
        <select name="departmentId" className="form-select mb-3" required
          value={form.departmentId} onChange={handleChange}>
          <option value="">Select department</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary w-100">Register</button>
      </form>
      <p className="text-center mt-3 mb-0">
        Already registered?{" "}
        <button className="btn btn-link p-0 align-baseline" onClick={onSwitch}>Login</button>
      </p>
    </div>
  );
}

export default Register;