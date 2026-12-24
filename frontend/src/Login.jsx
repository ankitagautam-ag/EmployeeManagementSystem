import { useState } from "react";
import { API_URL, saveAuth, jsonBody } from "./api";

function Login({ onLogin, onSwitch }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_URL}/auth/login`, jsonBody(form));
      if (!res.ok) throw new Error((await res.text()) || "Login failed");
      const data = await res.json();
      saveAuth(data);
      onLogin(data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="h4 text-center mb-4">Employee Management System</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input type="password" className="form-control" required value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary w-100">Login</button>
      </form>
      <p className="text-center mt-3 mb-0">
        No account?{" "}
        <button className="btn btn-link p-0 align-baseline" onClick={onSwitch}>Register</button>
      </p>
    </div>
  );
}

export default Login;