import { useEffect, useState } from "react";
import { api } from "./api";
import { Avatar, PageHeader, Stat, SearchBox, Empty } from "./ui";

const todayStr = () => new Date().toLocaleDateString("en-CA");
const time = (t) => (t ? new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—");
const hours = (a) => {
  if (!a.checkOut) return "—";
  const mins = Math.round((new Date(a.checkOut) - new Date(a.checkIn)) / 60000);
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

function StatusBadge({ r }) {
  return r.checkOut
    ? <span className="badge text-bg-success">Completed</span>
    : <span className="badge text-bg-warning">Working</span>;
}

function Attendance({ isAdmin }) {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    api(isAdmin ? "/attendance" : "/attendance/my")
      .then(setRecords)
      .catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);

  const act = async (path) => {
    setError("");
    try {
      await api(`/attendance/${path}`, { method: "POST" });
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const today = todayStr();
  const todayRec = records.find((r) => r.date === today);
  const month = today.slice(0, 7);

  const q = search.trim().toLowerCase();
  const filtered = records.filter(
    (r) =>
      (!date || r.date === date) &&
      (!q || `${r.employee?.firstName} ${r.employee?.lastName}`.toLowerCase().includes(q))
  );

  return (
    <div>
      <PageHeader
        title={isAdmin ? "Attendance" : "My Attendance"}
        subtitle={new Date().toLocaleDateString(undefined, {
          weekday: "long", month: "long", day: "numeric", year: "numeric",
        })}
      />

      {error && <div className="alert alert-danger">{error}</div>}

      {isAdmin ? (
        <div className="row g-3 mb-4">
          <Stat icon="bi-check-circle" color="success" label="Present today"
            value={records.filter((r) => r.date === today).length} />
          <Stat icon="bi-laptop" color="warning" label="Still working"
            value={records.filter((r) => r.date === today && !r.checkOut).length} />
          <Stat icon="bi-box-arrow-right" color="info" label="Checked out today"
            value={records.filter((r) => r.date === today && r.checkOut).length} />
          <Stat icon="bi-journal-text" label="Total records" value={records.length} />
        </div>
      ) : (
        <div className="row g-3 mb-4">
          <div className="col-lg-6">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h5 className="card-title">Today</h5>
                {!todayRec ? (
                  <p className="text-muted">You haven't checked in yet.</p>
                ) : (
                  <p>
                    In at <b>{time(todayRec.checkIn)}</b>
                    {todayRec.checkOut && <> · Out at <b>{time(todayRec.checkOut)}</b> ({hours(todayRec)})</>}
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
          <Stat icon="bi-calendar-check" color="success" label="Days present this month"
            value={records.filter((r) => r.date.startsWith(month)).length} />
          <Stat icon="bi-journal-text" label="Total days" value={records.length} />
        </div>
      )}

      <div className="card shadow-sm border-0">
        {isAdmin && (
          <div className="card-header bg-white d-flex flex-wrap gap-2 py-3">
            <SearchBox value={search} onChange={setSearch} placeholder="Search employee" />
            <input type="date" className="form-control w-auto" value={date}
              onChange={(e) => setDate(e.target.value)} />
            {date && (
              <button className="btn btn-light" onClick={() => setDate("")}>Clear date</button>
            )}
          </div>
        )}
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                {isAdmin && <th>Employee</th>}
                <th>Date</th><th>Check In</th><th>Check Out</th><th>Hours</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  {isAdmin && (
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar name={`${r.employee?.firstName} ${r.employee?.lastName}`} />
                        {r.employee?.firstName} {r.employee?.lastName}
                      </div>
                    </td>
                  )}
                  <td>{r.date}</td>
                  <td>{time(r.checkIn)}</td>
                  <td>{time(r.checkOut)}</td>
                  <td>{hours(r)}</td>
                  <td><StatusBadge r={r} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <Empty icon="bi-clock-history" text="No attendance records." />}
        </div>
      </div>
    </div>
  );
}

export default Attendance;