import { useEffect, useState } from "react";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, ArcElement, Tooltip, Legend, Filler,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { api, statusClass } from "./api";
import { Avatar, Stat } from "./ui";

ChartJS.register(
  CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, ArcElement, Tooltip, Legend, Filler
);
ChartJS.defaults.font.family = "system-ui, 'Segoe UI', sans-serif";
ChartJS.defaults.plugins.legend.labels.usePointStyle = true;

const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16"];
const LEAVE_COLORS = ["#f59e0b", "#10b981", "#ef4444"]; // Pending, Approved, Rejected

const dayKey = (d) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD
const lastDays = (n) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return d;
  });
const shortDay = (d) => d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
const time = (t) =>
  t ? new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
const hoursOf = (a) =>
  a.checkOut ? Math.round(((new Date(a.checkOut) - new Date(a.checkIn)) / 3600000) * 10) / 10 : 0;

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
};
const countAxis = { beginAtZero: true, ticks: { precision: 0 }, grid: { color: "#eef0f4" } };
const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: "68%",
  plugins: { legend: { position: "bottom" } },
};

function ChartCard({ title, subtitle, children, height = 260 }) {
  return (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-body">
        <h6 className="mb-0">{title}</h6>
        {subtitle && <div className="text-muted small">{subtitle}</div>}
        <div className="mt-3" style={{ height, position: "relative" }}>{children}</div>
      </div>
    </div>
  );
}

function NoData({ text = "No data yet." }) {
  return (
    <div className="h-100 d-flex align-items-center justify-content-center text-muted">{text}</div>
  );
}

function LeaveDoughnut({ leaves }) {
  const counts = ["Pending", "Approved", "Rejected"].map(
    (s) => leaves.filter((l) => l.status === s).length
  );
  if (counts.every((c) => c === 0)) return <NoData text="No leave requests yet." />;
  return (
    <Doughnut
      options={doughnutOptions}
      data={{
        labels: ["Pending", "Approved", "Rejected"],
        datasets: [{ data: counts, backgroundColor: LEAVE_COLORS, borderWidth: 0 }],
      }}
    />
  );
}

function RecentLeave({ leaves, showName }) {
  if (leaves.length === 0) return <p className="text-muted mb-0">No requests yet.</p>;
  return (
    <ul className="list-group list-group-flush">
      {leaves.slice(0, 5).map((l) => (
        <li className="list-group-item d-flex justify-content-between align-items-center px-0" key={l.id}>
          <div className="d-flex align-items-center gap-2">
            {showName && <Avatar name={`${l.employee?.firstName} ${l.employee?.lastName}`} />}
            <div>
              <b>{showName ? `${l.employee?.firstName} ${l.employee?.lastName}` : l.reason}</b>
              <div className="text-muted small">{l.startDate} → {l.endDate}</div>
            </div>
          </div>
          <span className={`badge ${statusClass[l.status]}`}>{l.status}</span>
        </li>
      ))}
    </ul>
  );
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

  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const header = (
    <div className="dash-banner rounded-4 text-white p-4 mb-4">
      <h1 className="h3 mb-1">{greet}{name ? `, ${name}` : ""} 👋</h1>
      <div className="opacity-75">
        {new Date().toLocaleDateString(undefined, {
          weekday: "long", year: "numeric", month: "long", day: "numeric",
        })}
      </div>
    </div>
  );

  const errorBox = error && <div className="alert alert-danger">{error}</div>;

  if (!data)
    return (
      <div>
        {header}
        {errorBox}
        {!error && <div className="spinner-border text-primary" role="status"></div>}
      </div>
    );

  /* ---------------- ADMIN ---------------- */
  if (isAdmin) {
    const [employees, departments, attendance, leaves] = data;
    const today = dayKey(new Date());
    const presentToday = attendance.filter((a) => a.date === today);
    const pending = leaves.filter((l) => l.status === "Pending").length;
    const rate = employees.length ? Math.round((presentToday.length / employees.length) * 100) : 0;

    const days = lastDays(7);
    const perDay = days.map((d) => attendance.filter((a) => a.date === dayKey(d)).length);

    const deptCounts = departments.map((d) => employees.filter((e) => e.departmentId === d.id).length);

    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - (5 - i));
      return d;
    });
    const hires = months.map(
      (m) => employees.filter((e) => e.hireDate.slice(0, 7) === dayKey(m).slice(0, 7)).length
    );

    return (
      <div>
        {header}
        {errorBox}

        <div className="row g-3 mb-3">
          <Stat icon="bi-people" label="Employees" value={employees.length} />
          <Stat icon="bi-building" label="Departments" value={departments.length} color="info" />
          <Stat icon="bi-check-circle" label={`Present today (${rate}%)`} value={presentToday.length} color="success" />
          <Stat icon="bi-hourglass-split" label="Pending leave" value={pending} color="warning" />
        </div>

        <div className="row g-3 mb-3">
          <div className="col-lg-8">
            <ChartCard title="Attendance, last 7 days" subtitle="Employees who checked in each day">
              <Bar
                options={{ ...baseOptions, scales: { y: countAxis, x: { grid: { display: false } } } }}
                data={{
                  labels: days.map(shortDay),
                  datasets: [{
                    data: perDay, backgroundColor: "#2563eb", borderRadius: 6, maxBarThickness: 44,
                  }],
                }}
              />
            </ChartCard>
          </div>
          <div className="col-lg-4">
            <ChartCard title="Leave requests" subtitle="By status">
              <LeaveDoughnut leaves={leaves} />
            </ChartCard>
          </div>
        </div>

        <div className="row g-3 mb-3">
          <div className="col-lg-4">
            <ChartCard title="Employees by department" subtitle="Headcount share">
              {employees.length === 0 ? (
                <NoData text="No employees yet." />
              ) : (
                <Doughnut
                  options={doughnutOptions}
                  data={{
                    labels: departments.map((d) => d.name),
                    datasets: [{
                      data: deptCounts,
                      backgroundColor: departments.map((_, i) => COLORS[i % COLORS.length]),
                      borderWidth: 0,
                    }],
                  }}
                />
              )}
            </ChartCard>
          </div>
          <div className="col-lg-8">
            <ChartCard title="New hires, last 6 months" subtitle="Based on hire date">
              <Line
                options={{ ...baseOptions, scales: { y: countAxis, x: { grid: { display: false } } } }}
                data={{
                  labels: months.map((m) => m.toLocaleDateString(undefined, { month: "short", year: "2-digit" })),
                  datasets: [{
                    data: hires, borderColor: "#10b981", backgroundColor: "rgba(16,185,129,.15)",
                    fill: true, tension: 0.35, pointRadius: 4, pointBackgroundColor: "#10b981",
                  }],
                }}
              />
            </ChartCard>
          </div>
        </div>

        <div className="row g-3">
          <div className="col-lg-6">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h6 className="mb-3">Checked in today</h6>
                {presentToday.length === 0 && <p className="text-muted mb-0">Nobody has checked in yet.</p>}
                <ul className="list-group list-group-flush">
                  {presentToday.slice(0, 6).map((a) => (
                    <li className="list-group-item d-flex justify-content-between align-items-center px-0" key={a.id}>
                      <div className="d-flex align-items-center gap-2">
                        <Avatar name={`${a.employee?.firstName} ${a.employee?.lastName}`} />
                        <div>
                          <b>{a.employee?.firstName} {a.employee?.lastName}</b>
                          <div className="text-muted small">
                            In {time(a.checkIn)}{a.checkOut && <> · Out {time(a.checkOut)}</>}
                          </div>
                        </div>
                      </div>
                      <span className={`badge ${a.checkOut ? "text-bg-success" : "text-bg-warning"}`}>
                        {a.checkOut ? "Completed" : "Working"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h6 className="mb-3">Recent leave requests</h6>
                <RecentLeave leaves={leaves} showName />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- EMPLOYEE ---------------- */
  const [attendance, leaves] = data;
  const today = dayKey(new Date());
  const todayRec = attendance.find((a) => a.date === today);
  const month = today.slice(0, 7);
  const thisMonth = attendance.filter((a) => a.date.startsWith(month));
  const monthHours = Math.round(thisMonth.reduce((s, a) => s + hoursOf(a), 0) * 10) / 10;

  const days = lastDays(14);
  const hoursPerDay = days.map((d) => {
    const rec = attendance.find((a) => a.date === dayKey(d));
    return rec ? hoursOf(rec) : 0;
  });

  return (
    <div>
      {header}
      {errorBox}

      <div className="row g-3 mb-3">
        <Stat icon="bi-calendar-check" label="Days present this month" value={thisMonth.length} />
        <Stat icon="bi-clock" label="Hours this month" value={monthHours} color="info" />
        <Stat icon="bi-hourglass-split" label="Pending leave"
          value={leaves.filter((l) => l.status === "Pending").length} color="warning" />
        <Stat icon="bi-check-circle" label="Approved leave"
          value={leaves.filter((l) => l.status === "Approved").length} color="success" />
      </div>

      <div className="row g-3 mb-3">
        <div className="col-lg-4">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <h6 className="mb-3">Today</h6>
              {!todayRec && <p className="text-muted">You haven't checked in yet.</p>}
              {todayRec && (
                <p>
                  Checked in at <b>{time(todayRec.checkIn)}</b>
                  {todayRec.checkOut && <><br />Checked out at <b>{time(todayRec.checkOut)}</b></>}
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
        <div className="col-lg-8">
          <ChartCard title="Hours worked, last 14 days" subtitle="Counted after you check out">
            <Bar
              options={{
                ...baseOptions,
                scales: { y: { ...countAxis, ticks: { precision: 1 } }, x: { grid: { display: false } } },
              }}
              data={{
                labels: days.map(shortDay),
                datasets: [{
                  data: hoursPerDay, backgroundColor: "#10b981", borderRadius: 6, maxBarThickness: 28,
                }],
              }}
            />
          </ChartCard>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <ChartCard title="My leave requests" subtitle="By status" height={230}>
            <LeaveDoughnut leaves={leaves} />
          </ChartCard>
        </div>
        <div className="col-lg-8">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-body">
              <h6 className="mb-3">My recent leave</h6>
              <RecentLeave leaves={leaves} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;