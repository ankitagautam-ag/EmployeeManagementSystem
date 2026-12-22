import { useEffect, useState } from "react";
import { api } from "./api";

const time = (t) => (t ? new Date(t).toLocaleTimeString() : "—");

function Attendance({ isAdmin }) {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");

  const load = () =>
    api(isAdmin ? "/attendance" : "/attendance/my")
      .then(setRecords)
      .catch((err) => setError(err.message));

  useEffect(() => { load(); }, []);

  const act = async (path) => {
    setError("");
    try {
      await api(`/attendance/${path}`, { method: "POST" });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>{isAdmin ? "All Attendance" : "My Attendance"}</h1>
      {error && <p>{error}</p>}

      {!isAdmin && (
        <p>
          <button onClick={() => act("check-in")}>Check In</button>{" "}
          <button onClick={() => act("check-out")}>Check Out</button>
        </p>
      )}

      <table style={{ margin: "20px auto" }} cellPadding="8">
        <thead>
          <tr>
            {isAdmin && <th>Employee</th>}
            <th>Date</th><th>Check In</th><th>Check Out</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              {isAdmin && (
                <td>{r.employee?.firstName} {r.employee?.lastName}</td>
              )}
              <td>{r.date}</td>
              <td>{time(r.checkIn)}</td>
              <td>{time(r.checkOut)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Attendance;