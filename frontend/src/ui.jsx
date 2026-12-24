const colors = ["primary", "success", "danger", "warning", "info", "secondary"];

export function Avatar({ name = "?" }) {
  const sum = [...name].reduce((s, c) => s + c.charCodeAt(0), 0);
  const color = colors[sum % colors.length];
  const initials = name.split(" ").filter(Boolean).slice(0, 2)
    .map((w) => w[0].toUpperCase()).join("");
  return (
    <div
      className={`rounded-circle d-flex align-items-center justify-content-center fw-semibold text-bg-${color}`}
      style={{ width: 38, height: 38, flexShrink: 0 }}
    >
      {initials || "?"}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h1 className="h3 mb-0">{title}</h1>
        {subtitle && <div className="text-muted">{subtitle}</div>}
      </div>
      <div className="d-flex gap-2 flex-wrap">{children}</div>
    </div>
  );
}

export function Stat({ icon, label, value, color = "primary" }) {
  return (
    <div className="col-6 col-xl-3">
      <div className="card shadow-sm border-0 h-100">
        <div className="card-body d-flex align-items-center gap-3">
          <div className={`fs-4 lh-1 p-3 rounded-3 text-${color} bg-${color}-subtle`}>
            <i className={`bi ${icon}`}></i>
          </div>
          <div>
            <div className="fs-4 fw-bold lh-1">{value}</div>
            <div className="text-muted small mt-1">{label}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="input-group" style={{ maxWidth: 280 }}>
      <span className="input-group-text bg-white">
        <i className="bi bi-search"></i>
      </span>
      <input className="form-control" placeholder={placeholder} value={value}
        onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Empty({ icon = "bi-inbox", text = "Nothing here yet." }) {
  return (
    <div className="text-center text-muted py-5">
      <i className={`bi ${icon} display-4 d-block mb-2`}></i>
      {text}
    </div>
  );
}

export function Modal({ title, show, onClose, children }) {
  if (!show) return null;
  return (
    <>
      <div className="modal d-block" tabIndex="-1" onClick={onClose}>
        <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content border-0 shadow">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <div className="modal-body">{children}</div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show"></div>
    </>
  );
}