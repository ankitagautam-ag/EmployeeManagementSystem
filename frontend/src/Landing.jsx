const features = [
  { icon: "bi-people", color: "primary", title: "Employee Management",
    text: "Keep every employee's details, salary and hire date in one place." },
  { icon: "bi-building", color: "info", title: "Departments",
    text: "Organise your team into departments and see headcount at a glance." },
  { icon: "bi-clock-history", color: "success", title: "Attendance Tracking",
    text: "One-click check-in and check-out with hours worked calculated for you." },
  { icon: "bi-calendar-check", color: "warning", title: "Leave Management",
    text: "Employees request leave online and admins approve or reject in seconds." },
  { icon: "bi-speedometer2", color: "danger", title: "Live Dashboard",
    text: "See who is present, who is on leave and what needs attention today." },
  { icon: "bi-shield-lock", color: "secondary", title: "Secure Access",
    text: "Token-based login with separate Admin and Employee permissions." },
];

const steps = [
  { n: 1, title: "Create your account", text: "Register with your name, email and department." },
  { n: 2, title: "Log in securely", text: "Your role decides what you see and what you can do." },
  { n: 3, title: "Get things done", text: "Check in, request leave and track everything from the dashboard." },
];

function Landing({ onLogin, onRegister }) {
  return (
    <div>
      {/* Navbar */}
      <nav className="navbar navbar-expand-md bg-white shadow-sm sticky-top">
        <div className="container">
          <a className="navbar-brand fw-bold text-primary" href="#top">
            <i className="bi bi-building me-2"></i>EMS
          </a>
          <div className="ms-auto d-flex align-items-center gap-3">
            <a href="#features" className="text-decoration-none text-secondary d-none d-md-inline">Features</a>
            <a href="#how" className="text-decoration-none text-secondary d-none d-md-inline">How it works</a>
            <a href="#roles" className="text-decoration-none text-secondary d-none d-md-inline">Roles</a>
            <button className="btn btn-outline-primary" onClick={onLogin}>Login</button>
            <button className="btn btn-primary" onClick={onRegister}>Register</button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header id="top" className="hero text-white">
        <div className="container py-5">
          <div className="row align-items-center g-5 py-lg-4">
            <div className="col-lg-6">
              <span className="badge rounded-pill text-bg-light text-primary mb-3 px-3 py-2">
                <i className="bi bi-stars me-1"></i>All-in-one HR tool
              </span>
              <h1 className="display-4 fw-bold mb-3">
                Manage your team,<br />attendance and leave
              </h1>
              <p className="lead mb-4 opacity-75">
                Employee Management System brings your people, departments, daily
                attendance and leave requests together in one simple dashboard.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <button className="btn btn-light btn-lg text-primary fw-semibold px-4" onClick={onRegister}>
                  Get started <i className="bi bi-arrow-right ms-1"></i>
                </button>
                <button className="btn btn-outline-light btn-lg px-4" onClick={onLogin}>
                  Login
                </button>
              </div>
              <div className="d-flex gap-4 mt-4 small opacity-75">
                <span><i className="bi bi-check2-circle me-1"></i>Free to use</span>
                <span><i className="bi bi-check2-circle me-1"></i>Secure login</span>
                <span><i className="bi bi-check2-circle me-1"></i>Simple setup</span>
              </div>
            </div>

            {/* Mock dashboard preview */}
            <div className="col-lg-6">
              <div className="card border-0 shadow-lg text-dark hero-card">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="mb-0">Today at a glance</h6>
                    <span className="badge text-bg-success">Live</span>
                  </div>
                  <div className="row g-3 mb-3">
                    {[
                      ["bi-people", "primary", "24", "Employees"],
                      ["bi-check-circle", "success", "18", "Present"],
                      ["bi-hourglass-split", "warning", "3", "Pending leave"],
                    ].map(([icon, color, value, label]) => (
                      <div className="col-4" key={label}>
                        <div className={`rounded-3 p-3 text-center bg-${color}-subtle`}>
                          <i className={`bi ${icon} fs-4 text-${color}`}></i>
                          <div className="fs-4 fw-bold">{value}</div>
                          <div className="small text-muted">{label}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {[["Engineering", 80], ["Design", 55], ["HR", 30]].map(([name, pct]) => (
                    <div className="mb-2" key={name}>
                      <div className="d-flex justify-content-between small">
                        <span>{name}</span><span className="text-muted">{pct}%</span>
                      </div>
                      <div className="progress" style={{ height: 8 }}>
                        <div className="progress-bar" style={{ width: `${pct}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features */}
      <section id="features" className="py-5">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Everything you need to run your team</h2>
            <p className="text-muted">Simple tools that cover the daily work of managing people.</p>
          </div>
          <div className="row g-4">
            {features.map((f) => (
              <div className="col-md-6 col-lg-4" key={f.title}>
                <div className="card h-100 border-0 shadow-sm feature-card">
                  <div className="card-body p-4">
                    <div className={`feature-icon text-${f.color} bg-${f.color}-subtle mb-3`}>
                      <i className={`bi ${f.icon}`}></i>
                    </div>
                    <h5>{f.title}</h5>
                    <p className="text-muted mb-0">{f.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-5 bg-white">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold">How it works</h2>
            <p className="text-muted">Up and running in three steps.</p>
          </div>
          <div className="row g-4 text-center">
            {steps.map((s) => (
              <div className="col-md-4" key={s.n}>
                <div className="step-number mx-auto mb-3">{s.n}</div>
                <h5>{s.title}</h5>
                <p className="text-muted">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="py-5">
        <div className="container py-4">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Built for admins and employees</h2>
            <p className="text-muted">Everyone sees exactly what they need.</p>
          </div>
          <div className="row g-4">
            {[
              { icon: "bi-person-gear", title: "Admin", color: "primary",
                points: ["Manage employees and departments", "View everyone's attendance",
                  "Approve or reject leave requests", "Dashboard with company-wide stats"] },
              { icon: "bi-person-check", title: "Employee", color: "success",
                points: ["Check in and out each day", "Request leave and track its status",
                  "See your monthly attendance", "Personal dashboard"] },
            ].map((r) => (
              <div className="col-md-6" key={r.title}>
                <div className="card h-100 border-0 shadow-sm">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div className={`feature-icon text-${r.color} bg-${r.color}-subtle`}>
                        <i className={`bi ${r.icon}`}></i>
                      </div>
                      <h4 className="mb-0">{r.title}</h4>
                    </div>
                    <ul className="list-unstyled mb-0">
                      {r.points.map((p) => (
                        <li className="mb-2" key={p}>
                          <i className={`bi bi-check-circle-fill text-${r.color} me-2`}></i>{p}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-5">
        <div className="container">
          <div className="cta rounded-4 text-white text-center p-5">
            <h2 className="fw-bold mb-2">Ready to get organised?</h2>
            <p className="opacity-75 mb-4">Create your account and start in under a minute.</p>
            <button className="btn btn-light btn-lg text-primary fw-semibold px-5" onClick={onRegister}>
              Create account
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-secondary py-4">
        <div className="container d-flex flex-wrap justify-content-between gap-2">
          <span><i className="bi bi-building me-2"></i>Employee Management System</span>
          <span>© {new Date().getFullYear()} All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}

export default Landing;