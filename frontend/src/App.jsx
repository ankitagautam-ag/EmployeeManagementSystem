import { useState } from "react";
import { getAuth, logout } from "./api";
import Login from "./Login";
import Register from "./Register";
import Employees from "./Employees";
import Departments from "./Departments";
import Attendance from "./Attendance";
import Leave from "./Leave";

function App() {
  const [auth, setAuth] = useState(getAuth());
  const [showRegister, setShowRegister] = useState(false);
  const [page, setPage] = useState(null);

  if (!auth)
    return showRegister ? (
      <Register onSwitch={() => setShowRegister(false)} />
    ) : (
      <Login onLogin={setAuth} onSwitch={() => setShowRegister(true)} />
    );

  const isAdmin = auth.role === "Admin";
  const pages = isAdmin
    ? ["Employees", "Departments", "Attendance", "Leave"]
    : ["Attendance", "Leave"];
  const current = page ?? pages[0];

  return (
    <div>
      <nav>
        {pages.map((p) => (
          <button key={p} onClick={() => setPage(p)}>{p}</button>
        ))}
        <button onClick={logout}>Logout ({auth.name || auth.role})</button>
      </nav>

      {current === "Employees" && <Employees />}
      {current === "Departments" && <Departments />}
      {current === "Attendance" && <Attendance isAdmin={isAdmin} />}
      {current === "Leave" && <Leave isAdmin={isAdmin} />}
    </div>
  );
}

export default App;