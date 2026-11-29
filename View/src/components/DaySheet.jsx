import { StatusBadge, formatTime, todayIso } from "./ui";

const CLOSED = ["completed", "cancelled", "no_show"];

function dayLabel(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// The clinic's appointment book: one ruled sheet per day, times in the margin.
// viewer decides what each entry names: a patient sees the doctor, a doctor sees the patient,
// front desk sees both. actions(a) renders the buttons on the right of an entry.
export default function DaySheet({ appointments, viewer, actions, emptyText, headingLevel = 2 }) {
    const Heading = `h${headingLevel}`;

    if (appointments.length === 0) {
        return <p className="day-sheet-empty">{emptyText}</p>;
    }

    const days = [];
    for (const appointment of appointments) {
        const last = days[days.length - 1];
        if (last && last.date === appointment.appointment_date) last.items.push(appointment);
        else days.push({ date: appointment.appointment_date, items: [appointment] });
    }
    const today = todayIso();

    return (
        <div className="day-sheet">
            {days.map(day => (
                <section className="day-sheet-day" key={day.date} aria-label={dayLabel(day.date)}>
                    <Heading className="day-sheet-date">
                        {dayLabel(day.date)}
                        {day.date === today && <span className="today-mark">Today</span>}
                    </Heading>
                    <ol className="day-sheet-rows">
                        {day.items.map(a => (
                            <li key={a.appointment_id} className={`day-sheet-row ${CLOSED.includes(a.status) ? "is-closed" : ""}`}>
                                <time className="day-sheet-time" dateTime={`${a.appointment_date}T${formatTime(a.appointment_time)}`}>
                                    {formatTime(a.appointment_time)}
                                </time>
                                <div className="day-sheet-entry">
                                    <strong>{entryTitle(a, viewer)}</strong>
                                    <span>{entryDetail(a, viewer)}</span>
                                </div>
                                <div className="day-sheet-side">
                                    <StatusBadge status={a.status} />
                                    {actions && <div className="row-actions">{actions(a)}</div>}
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            ))}
        </div>
    );
}

function entryTitle(a, viewer) {
    if (viewer === "patient") return `Dr. ${a.doctor_name}`;
    return a.patient_name;
}

function entryDetail(a, viewer) {
    const reason = a.reason || "No reason given";
    if (viewer === "patient") return `${a.specialization || "General practice"}. ${reason}`;
    if (viewer === "doctor") return reason;
    return `With Dr. ${a.doctor_name}. ${reason}`;
}
