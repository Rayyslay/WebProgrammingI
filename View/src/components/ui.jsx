import { useId } from "react";

// Small shared building blocks used by every page

export function PageHeader({ title, description, children }) {
    return (
        <div className="page-heading">
            <div>
                <h1>{title}</h1>
                {description && <p>{description}</p>}
            </div>
            {children && <div className="heading-actions">{children}</div>}
        </div>
    );
}

export function Card({ title, aside, children }) {
    return (
        <section className="resource-card">
            {(title || aside) && (
                <div className="resource-card-heading">
                    {title && <h2>{title}</h2>}
                    {aside}
                </div>
            )}
            {children}
        </section>
    );
}

const STATUS_TONES = {
    requested: "warning",
    scheduled: "info",
    completed: "success",
    cancelled: "muted",
    no_show: "danger",
    active: "success",
    refill_requested: "warning",
    refill_approved: "success",
    refill_denied: "danger",
    expired: "muted",
    ordered: "warning"
};

export function StatusBadge({ status }) {
    if (!status) return null;
    const words = status.replace(/_/g, " ");
    return (
        <span className={`status-badge tone-${STATUS_TONES[status] || "muted"}`}>
            {words.charAt(0).toUpperCase() + words.slice(1)}
        </span>
    );
}

export function Alert({ type = "error", children }) {
    if (!children) return null;
    return (
        <div className={`alert alert-${type}`} role={type === "error" ? "alert" : "status"}>
            <span className="visually-hidden">{type === "error" ? "Error: " : "Success: "}</span>
            {children}
        </div>
    );
}

// <Field label="Phone" value={form.phone} onChange={v => set("phone", v)} />
export function Field({ label, value, onChange, type = "text", options, required, placeholder, hint, id: givenId, ...rest }) {
    const generatedId = useId();
    const id = givenId || generatedId;
    const hintId = hint ? `${id}-hint` : undefined;
    const common = {
        id,
        value: value ?? "",
        onChange: event => onChange(event.target.value),
        required,
        "aria-describedby": hintId,
        ...rest
    };
    return (
        <div className="form-group">
            <label htmlFor={id}>
                {label}
                {required && <span className="required-mark" aria-hidden="true"> *</span>}
            </label>
            {type === "select" ? (
                <select {...common}>
                    <option value="">{placeholder || "Select…"}</option>
                    {options.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
            ) : type === "textarea" ? (
                <textarea placeholder={placeholder} {...common} />
            ) : (
                <input type={type} placeholder={placeholder} {...common} />
            )}
            {hint && <small id={hintId} className="hint">{hint}</small>}
        </div>
    );
}

export function Loading({ text = "Loading…" }) {
    return <p className="loading-message" role="status" aria-live="polite">{text}</p>;
}

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const formatTime = (time) => (time ? String(time).slice(0, 5) : "-");

export function formatDate(date) {
    if (!date) return "-";
    const [y, m, d] = String(date).slice(0, 10).split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
