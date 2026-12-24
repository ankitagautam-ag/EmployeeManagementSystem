import { useEffect, useState } from "react";
import { api, jsonBody, statusClass } from "./api";
import { Avatar, PageHeader, Stat, SearchBox, Empty, Modal } from "./ui";

const empty = { startDate: "", endDate: "", reason: "" };
const days = (l) => Math.round((new Date(l.endDate) - new Date(l.startDate)) / 86400000) + 1;
const tabs = ["All", "Pending", "Approved", "Rejected"];

function Leave({ isAdmin }) {
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState(empty);
  const [show, setShow] = useState(false);
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const load = () =>
    api(isAdmin ? "/leave" : "/leave/my").then(setLeaves).catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      await api("/leave", jsonBody(form));
      setForm(empty);
      setShow(false);
      await load();
    } catch (err) {
      setFormError(err.message);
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

  const count = (s) => (s === "All" ? leaves.length : leaves.filter((l) => l.status === s).length);
  const q = search.trim().toLowerCase();
  const filtered = leaves.filter(
    (l) =>
      (tab === "All" || l.status === tab) &&
      (!q || `${l.employee?.firstName} ${l.employee?.lastName} ${l.reason}`.toLowerCase().includes(q))
  );

  return (
    <div>
      <PageHeader title={isAdmin ? "Leave Requests" : "My Leave"} subtitle={`${leaves.length} total`}>
        {!isAdmin && (
          <button className="btn btn-primary" onClick={() => { setFormError(""); setShow(true); }}>
            <i className="bi bi-plus-lg me-1"></i>Request Leave
          </button>
        )}
      </PageHeader>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-3 mb-4">
        <Stat icon="bi-hourglass-split" color="warning" label="Pending" value={count("Pending")} />
        <Stat icon="bi-check-circle" color="success" label="Approved" value={count("Approved")} />
        <Stat icon="bi-x-circle" color="danger" label="Rejected" value={count("Rejected")} />
        <Stat icon="bi-journal-text" label="Total" value={count("All")} />
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white pt-3">
          <ul className="nav nav-tabs card-header-tabs">
            {tabs.map((t) => (
              <li className="nav-item" key={t}>
                <button className={`nav-link ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                  {t} <span className="badge text-bg-light border ms-1">{count(t)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {isAdmin && (
          <div className="p-3 border-bottom">
            <SearchBox value={search} onChange={setSearch} placeholder="Search employee or reason" />
          </div>
        )}
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                {isAdmin && <th>Employee</th>}
                <th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th>
                {isAdmin && <th className="text-end">Action</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id}>
                  {isAdmin && (
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar name={`${l.employee?.firstName} ${l.employee?.lastName}`} />
                        {l.employee?.firstName} {l.employee?.lastName}
                      </div>
                    </td>
                  )}
                  <td>{l.startDate}</td>
                  <td>{l.endDate}</td>
                  <td>{days(l)}</td>
                  <td>{l.reason}</td>
                  <td><span className={`badge ${statusClass[l.status]}`}>{l.status}</span></td>
                  {isAdmin && (
                    <td className="text-end">
                      {l.status === "Pending" && (
                        <>
                          <button className="btn btn-sm btn-success me-2"
                            onClick={() => decide(l.id, "Approved")}>
                            <i className="bi bi-check-lg me-1"></i>Approve
                          </button>
                          <button className="btn btn-sm btn-danger"
                            onClick={() => decide(l.id, "Rejected")}>
                            <i className="bi bi-x-lg me-1"></i>Reject
                          </button>
                        </>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <Empty icon="bi-calendar-x" text="No leave requests." />}
        </div>
      </div>

      <Modal title="Request Leave" show={show} onClose={() => setShow(false)}>
        {formError && <div className="alert alert-danger">{formError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-6">
              <label className="form-label">Start date</label>
              <input type="date" className="form-control" required value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </div>
            <div className="col-6">
              <label className="form-label">End date</label>
              <input type="date" className="form-control" required value={form.endDate}
                min={form.startDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
            </div>
            <div className="col-12">
              <label className="form-label">Reason</label>
              <textarea className="form-control" rows="3" required value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })} />
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-light" onClick={() => setShow(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Submit request</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default Leave;