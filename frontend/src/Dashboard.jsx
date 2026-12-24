import { useEffect, useState } from "react";
import { api, statusClass } from "./api";

const todayStr = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
const time = (t) => (t ? new Date(t).toLocaleTimeString() : "—");

function Stat({ icon, label, value, color = "primary" }) {
  return (
    <div className="col-sm-6 col-xl-3">
      <div className="card shadow-sm h-100">
        <div className="card-body d-flex align-items-center gap-3">
          <div className={`fs-3 lh-1 p-3 rounded-3 text-${color} bg-${color}-subtle`}>
            <i className={`bi ${icon}`}></i>
          </div>
          <div>
            <div className="fs-3 fw-bold">{value}</div>
            <div className="text-muted small">{label}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Badge({ status }) {
  return <span className={`badge ${statusClass[status]}`}>{status}</span>;
}

function Dashboard({ isAdmin, name }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    const requests = isAdmin
      ? [api("/employees"), api("/departments"), api("/attendance"), api("/leave")]
      : [api("/attendance/my"), api("/leave/my")];
    Promise.all(requests).then(setData).catch((e) => setError(e.message));
  };

  useEffect(() => { load(); }, []);

  const act = async (path) => {
    setError("");
    try {
      await api(`/attendance/${path}`, { method: "POST" });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const header = (
    <>
      <h1 className="h3 mb-1">Welcome{name ? `, ${name}` : ""}</h1>
      <p className="text-muted">
        {new Date().toLocaleDateString(undefined, {
          weekday: "long", year: "numeric", month: "long", day: "numeric",
        })}
      </p>
      {error && <div className="alert alert-danger">{error}</div>}
    </>
  );

  if (!data)
    return (
      <div>
        {header}
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );

  if (isAdmin) {
    const [employees, departments, attendance, leaves] = data;
    const presentToday = attendance.filter((a) => a.date === todayStr()).length;
    const pending = leaves.filter((l) => l.status === "Pending").length;

    const counts = {};
    employees.forEach((e) => {
      const n = e.department?.name ?? "None";
      counts[n] = (counts[n] || 0) + 1;
    });
    const max = Math.max(1, ...Object.values(counts));

    return (
      <div>
        {header}
        <div className="row g-3 mb-4">
          <Stat icon="bi-people" label="Employees" value={employees.length} />
          <Stat icon="bi-building" label="Departments" value={departments.length} color="info" />
          <Stat icon="bi-check-circle" label="Present today" value={presentToday} color="success" />
          <Stat icon="bi-hourglass-split" label="Pending leave" value={pending} color="warning" />
        </div>

        <div className="row g-3">
          <div className="col-lg-6">
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <h5 className="card-title mb-3">Employees by department</h5>
                {Object.keys(counts).length === 0 && (
                  <p className="text-muted">No employees yet.</p>
                )}
                {Object.entries(counts).map(([dept, n]) => (
                  <div className="mb-3" key={dept}>
                    <div className="d-flex justify-content-between small">
                      <span>{dept}</span><b>{n}</b>
                    </div>
                    <div className="progress" style={{ height: 8 }}>
                      <div className="progress-bar" style={{ width: `${(n / max) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card shadow-sm h-100">
              <div className="card-body">
                <h5 className="card-title mb-3">Recent leave requests</h5>
                {leaves.length === 0 && <p className="text-muted">No requests yet.</p>}
                <ul className="list-group list-group-flush">
                  {leaves.slice(0, 5).map((l) => (
                    <li className="list-group-item d-flex justify-content-between align-items-center px-0" key={l.id}>
                      <div>
                        <b>{l.employee?.firstName} {l.employee?.lastName}</b>
                        <div className="text-muted small">{l.startDate} → {l.endDate}</div>
                      </div>
                      <Badge status={l.status} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Employee view
  const [attendance, leaves] = data;
  const todayRec = attendance.find((a) => a.date === todayStr());
  const month = todayStr().slice(0, 7);
  const daysPresent = attendance.filter((a) => a.date.startsWith(month)).length;

  return (
    <div>
      {header}
      <div className="row g-3 mb-4">
        <Stat icon="bi-calendar-check" label="Days present this month" value={daysPresent} />
        <Stat icon="bi-hourglass-split" label="Pending leave"
          value={leaves.filter((l) => l.status === "Pending").length} color="warning" />
        <Stat icon="bi-check-circle" label="Approved leave"
          value={leaves.filter((l) => l.status === "Approved").length} color="success" />
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title mb-3">Today</h5>
              {!todayRec && <p className="text-muted">You haven't checked in yet.</p>}
              {todayRec && (
                <p>
                  Checked in at <b>{time(todayRec.checkIn)}</b>
                  {todayRec.checkOut && <> · Checked out at <b>{time(todayRec.checkOut)}</b></>}
                </p>
              )}
              <button className="btn btn-success me-2" disabled={!!todayRec}
                onClick={() => act("check-in")}>
                <i className="bi bi-box-arrow-in-right me-1"></i>Check In
              </button>
              <button className="btn btn-danger" disabled={!todayRec || !!todayRec.checkOut}
                onClick={() => act("check-out")}>
                <i className="bi bi-box-arrow-right me-1"></i>Check Out
              </button>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title mb-3">My recent leave</h5>
              {leaves.length === 0 && <p className="text-muted">No requests yet.</p>}
              <ul className="list-group list-group-flush">
                {leaves.slice(0, 5).map((l) => (
                  <li className="list-group-item d-flex justify-content-between align-items-center px-0" key={l.id}>
                    <div>
                      <b>{l.reason}</b>
                      <div className="text-muted small">{l.startDate} → {l.endDate}</div>
                    </div>
                    <Badge status={l.status} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;