import { useState } from "react";
import { api, jsonBody } from "./api";
import { PageHeader } from "./ui";

const empty = { currentPassword: "", newPassword: "", confirm: "" };

function ChangePassword() {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (form.newPassword !== form.confirm) {
      setError("New password and confirm password do not match.");
      return;
    }
    try {
      await api("/auth/change-password", jsonBody({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      }));
      setForm(empty);
      setSuccess("Your password was changed. Use the new password the next time you log in.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Change Password" subtitle="Keep your account safe" />
      <div className="card shadow-sm border-0" style={{ maxWidth: 480 }}>
        <div className="card-body p-4">
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Current password</label>
              <input name="currentPassword" type="password" className="form-control" required
                value={form.currentPassword} onChange={handleChange} />
            </div>
            <div className="mb-3">
              <label className="form-label">New password</label>
              <input name="newPassword" type="password" className="form-control" required
                minLength={6} value={form.newPassword} onChange={handleChange} />
              <div className="form-text">At least 6 characters.</div>
            </div>
            <div className="mb-3">
              <label className="form-label">Confirm new password</label>
              <input name="confirm" type="password" className="form-control" required
                value={form.confirm} onChange={handleChange} />
            </div>
            <button type="submit" className="btn btn-primary">Change password</button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChangePassword;