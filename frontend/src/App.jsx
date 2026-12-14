import { useState } from "react";
import Employees from "./Employees";
import Departments from "./Departments";

function App() {
  const [page, setPage] = useState("employees");

  return (
    <div>
      <nav>
        <button onClick={() => setPage("employees")}>Employees</button>{" "}
        <button onClick={() => setPage("departments")}>Departments</button>
      </nav>
      {page === "employees" ? <Employees /> : <Departments />}
    </div>
  );
}

export default App;