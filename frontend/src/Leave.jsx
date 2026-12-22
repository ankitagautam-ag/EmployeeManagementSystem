import { useEffect, useState } from "react";
import { api, jsonBody } from "./api";

const empty = { startDate: "", endDate: "", reason: "" };

function Leave({ isAdmin }) {
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const load = () =>
    api(isAdmin ? "/leave" : "/leave/my")
      .then(setLeaves)
      .catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api("/leave", jsonBody(form));
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const decide = async (id, status) => {
    setError("");
    try {
      await api(`/leave/${id}/status`, jsonBody({ status }, "PUT"));
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>{isAdmin ? "Leave Requests" : "My Leave"}</h1>
      {error && <p>{error}</p>}

      {!isAdmin && (
        <form onSubmit={handleSubmit}>
          <input type="date" title="Start date" required value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          <input type="date" title="End date" required value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          <input placeholder="Reason" required value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          <button type="submit">Request Leave</button>
        </form>
      )}

      <table style={{ margin: "20px auto" }} cellPadding="8">
        <thead>
          <tr>
            {isAdmin && <th>Employee</th>}
            <th>From</th><th>To</th><th>Reason</th><th>Status</th>
            {isAdmin && <th>Action</th>}
          </tr>
        </thead>
        <tbody>
          {leaves.map((l) => (
            <tr key={l.id}>
              {isAdmin && <td>{l.employee?.firstName} {l.employee?.lastName}</td>}
              <td>{l.startDate}</td>
              <td>{l.endDate}</td>
              <td>{l.reason}</td>
              <td>{l.status}</td>
              {isAdmin && (
                <td>
                  {l.status === "Pending" && (
                    <>
                      <button onClick={() => decide(l.id, "Approved")}>Approve</button>{" "}
                      <button onClick={() => decide(l.id, "Rejected")}>Reject</button>
                    </>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Leave;