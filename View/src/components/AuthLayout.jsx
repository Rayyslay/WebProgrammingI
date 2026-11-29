import { Link } from "react-router-dom";
import Logo from "./Logo";
import "../Auth.css";

// The same ruled appointment book the portal uses, shown empty: open times waiting to be booked.
const SHEET = [
    { time: "09:00", open: false },
    { time: "09:30", open: true },
    { time: "10:00", open: true },
    { time: "10:30", open: false },
    { time: "11:00", open: true },
    { time: "11:30", open: true },
    { time: "12:00", open: false }
];

export default function AuthLayout({ title, description, switchText, switchLink, switchLabel, children }) {
    return (
        <div className="auth-page">
            <main className="auth-panel">
                <Link className="auth-brand" to="/login" aria-label="CarePoint, sign in"><Logo /></Link>

                <div className="auth-form-wrap">
                    <h1>{title}</h1>
                    <p className="auth-description">{description}</p>
                    {children}
                    <p className="auth-switch">{switchText} <Link to={switchLink}>{switchLabel}</Link></p>
                </div>

                <p className="auth-footnote">City Health Clinic, 12 Main Street</p>
            </main>

            <aside className="auth-aside" aria-label="How booking works">
                <div className="auth-sheet">
                    <p className="auth-sheet-title">Dr. Khan, Monday morning</p>
                    <ol className="day-sheet-rows">
                        {SHEET.map(row => (
                            <li key={row.time} className={`day-sheet-row ${row.open ? "" : "is-closed"}`}>
                                <span className="day-sheet-time">{row.time}</span>
                                <span className="day-sheet-entry">
                                    <strong>{row.open ? "Open" : "Booked"}</strong>
                                </span>
                            </li>
                        ))}
                    </ol>
                    <p className="auth-sheet-caption">
                        See every doctor's open times and book one yourself. The front desk confirms it and your doctor writes up the visit here afterwards.
                    </p>
                </div>
            </aside>
        </div>
    );
}
