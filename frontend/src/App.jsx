import { useState } from "react";
import { getAuth, logout } from "./api";
import Landing from "./Landing";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import Employees from "./Employees";
import Departments from "./Departments";
import Attendance from "./Attendance";
import Leave from "./Leave";

const icons = {
  Dashboard: "bi-speedometer2",
  Employees: "bi-people",
  Departments: "bi-building",
  Attendance: "bi-clock-history",
  Leave: "bi-calendar-check",
};

function App() {
  const [auth, setAuth] = useState(getAuth());
  const [view, setView] = useState("landing"); // landing | login | register
  const [page, setPage] = useState("Dashboard");

  if (!auth) {
    if (view === "landing")
      return (
        <Landing
          onLogin={() => setView("login")}
          onRegister={() => setView("register")}
        />
      );

    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center p-3">
        <div className="w-100" style={{ maxWidth: 440 }}>
          <button
            className="btn btn-link text-decoration-none mb-2 p-0"
            onClick={() => setView("landing")}
          >
            <i className="bi bi-arrow-left me-1"></i>Back to home
          </button>
          <div className="card shadow-sm border-0">
            <div className="card-body p-4">
              {view === "register" ? (
                <Register onSwitch={() => setView("login")} />
              ) : (
                <Login onLogin={setAuth} onSwitch={() => setView("register")} />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isAdmin = auth.role === "Admin";
  const pages = isAdmin
    ? ["Dashboard", "Employees", "Departments", "Attendance", "Leave"]
    : ["Dashboard", "Attendance", "Leave"];

  return (
    <div className="d-flex layout">
      <aside className="sidebar bg-dark text-white p-3 d-flex flex-column">
        <div className="fs-4 fw-bold mb-4">
          <i className="bi bi-building me-2"></i>EMS
        </div>
        <ul className="nav nav-pills flex-column gap-1">
          {pages.map((p) => (
            <li className="nav-item" key={p}>
              <button
                className={`nav-link w-100 text-start ${page === p ? "active" : ""}`}
                onClick={() => setPage(p)}
              >
                <i className={`bi ${icons[p]} me-2`}></i>{p}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-3">
          <div className="fw-semibold">{auth.name || auth.role}</div>
          <div className="small text-secondary mb-2">{auth.role}</div>
          <button className="btn btn-outline-light w-100" onClick={logout}>
            <i className="bi bi-box-arrow-right me-2"></i>Logout
          </button>
        </div>
      </aside>

      <main className="flex-grow-1 p-4" style={{ minWidth: 0 }}>
        {page === "Dashboard" && <Dashboard isAdmin={isAdmin} name={auth.name} />}
        {page === "Employees" && <Employees />}
        {page === "Departments" && <Departments />}
        {page === "Attendance" && <Attendance isAdmin={isAdmin} />}
        {page === "Leave" && <Leave isAdmin={isAdmin} />}
      </main>
    </div>
  );
}

export default App;