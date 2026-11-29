import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { displayName, useAuth } from "../context/AuthContext";
import DaySheet from "../components/DaySheet";
import { Card, Loading, PageHeader, formatDate, formatTime, todayIso } from "../components/ui";

export default function Home() {
    const { user } = useAuth();
    const [upcoming, setUpcoming] = useState(null);
    const [patients, setPatients] = useState(null);

    useEffect(() => {
        api.get("/appointments", { params: { from: todayIso(), limit: 100 } })
            .then(({ data }) => setUpcoming(data.filter(a => ["requested", "scheduled"].includes(a.status))))
            .catch(() => setUpcoming([]));
        if (user.role !== "patient") {
            api.get("/patients", { params: { limit: 1 } })
                .then(({ data }) => setPatients(data[0]?.total_count ?? 0))
                .catch(() => {});
        }
    }, [user.role]);

    const role = user.role;
    const name = role === "doctor" ? `Dr. ${displayName(user)}` : displayName(user).split(" ")[0];
    const today = todayIso();
    const todays = upcoming?.filter(a => a.appointment_date === today) ?? [];
    const waiting = upcoming?.filter(a => a.status === "requested") ?? [];
    const next = upcoming?.[0];
    const viewer = role === "patient" ? "patient" : role === "doctor" ? "doctor" : "desk";

    let summary = "Loading your schedule…";
    if (upcoming) {
        if (role === "patient") {
            summary = next
                ? `Your next visit is on ${formatDate(next.appointment_date)} at ${formatTime(next.appointment_time)} with Dr. ${next.doctor_name}.`
                : "You have no visits booked. Pick a doctor to see their free times.";
        } else if (role === "doctor") {
            summary = todays.length
                ? `You have ${todays.length} ${todays.length === 1 ? "patient" : "patients"} booked today.`
                : "No patients are booked with you today.";
        } else {
            const count = (n, one, many) => (n === 0 ? `no ${many}` : `${n} ${n === 1 ? one : many}`);
            const visits = count(todays.length, "visit", "visits");
            const requests = count(waiting.length, "request", "requests");
            summary = `${visits.charAt(0).toUpperCase() + visits.slice(1)} today and ${requests} waiting for confirmation.`;
            if (patients !== null) summary += ` ${patients} registered ${patients === 1 ? "patient" : "patients"}.`;
        }
    }

    return (
        <div className="page-content">
            <PageHeader title={`Hello, ${name}`} description={summary}>
                {role === "patient" && <Link className="primary-button" to="/doctors">Book a visit</Link>}
                {(role === "staff" || role === "admin") && <Link className="secondary-button" to="/appointments">Open the appointment book</Link>}
            </PageHeader>

            <Card
                title={role === "patient" ? "Your upcoming visits" : "Coming up"}
                aside={<Link className="text-link" to="/appointments">All appointments</Link>}
            >
                {upcoming === null ? <Loading /> : (
                    <DaySheet
                        appointments={upcoming.slice(0, 12)}
                        viewer={viewer}
                        headingLevel={3}
                        emptyText={role === "patient"
                            ? <>Nothing coming up. Earlier visits, prescriptions and lab results are in <Link className="text-link" to="/my-records">My records</Link>.</>
                            : "No upcoming appointments."}
                    />
                )}
            </Card>
        </div>
    );
}
