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
      <div>
        <h1>Registered!</h1>
        <button onClick={onSwitch}>Go to login</button>
      </div>
    );

  return (
    <div>
      <h1>Register</h1>
      {error && <p>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input name="firstName" placeholder="First name" required
          value={form.firstName} onChange={handleChange} />
        <input name="lastName" placeholder="Last name" required
          value={form.lastName} onChange={handleChange} />
        <input name="email" type="email" placeholder="Email" required
          value={form.email} onChange={handleChange} />
        <input name="phone" placeholder="Phone"
          value={form.phone} onChange={handleChange} />
        <input name="password" type="password" placeholder="Password (min 6)" required
          value={form.password} onChange={handleChange} />
        <select name="departmentId" required value={form.departmentId}
          onChange={handleChange}>
          <option value="">Select department</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <button type="submit">Register</button>
      </form>
      <p>Already registered? <button onClick={onSwitch}>Login</button></p>
    </div>
  );
}

export default Register;