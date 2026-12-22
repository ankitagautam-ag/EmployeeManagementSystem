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
      <h1>Login</h1>
      {error && <p>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input type="email" placeholder="Email" required value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Password" required value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button type="submit">Login</button>
      </form>
      <p>No account? <button onClick={onSwitch}>Register</button></p>
    </div>
  );
}

export default Login;