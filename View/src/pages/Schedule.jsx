import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Alert, Card, DAYS, Field, PageHeader, formatTime } from "../components/ui";

const NEW_ROW = { day_of_week: "1", start_time: "09:00", end_time: "13:00", slot_minutes: "30" };

// Weekly working hours. PUT /doctors/{id}/schedule replaces the whole week.
export default function Schedule() {
    const { user } = useAuth();
    const isAdmin = user.role === "admin";
    const [doctors, setDoctors] = useState([]);
    const [doctorId, setDoctorId] = useState(isAdmin ? "" : String(user.profile?.doctor_id ?? ""));
    const [rows, setRows] = useState([]);
    const [message, setMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        if (isAdmin) api.get("/doctors", { params: { limit: 100 } }).then(({ data }) => setDoctors(data));
    }, [isAdmin]);

    useEffect(() => {
        if (!doctorId) return;
        api.get(`/doctors/${doctorId}`)
            .then(({ data }) => setRows(data.schedule.map(s => ({
                day_of_week: String(s.day_of_week),
                start_time: formatTime(s.start_time),
                end_time: formatTime(s.end_time),
                slot_minutes: String(s.slot_minutes)
            }))))
            .catch(err => setMessage({ type: "error", text: errorMessage(err) }));
    }, [doctorId]);

    const update = (index, key, value) => setRows(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

    const save = async () => {
        setMessage({ type: "", text: "" });
        try {
            await api.put(`/doctors/${doctorId}/schedule`, {
                slots: rows.map(r => ({ ...r, day_of_week: Number(r.day_of_week), slot_minutes: Number(r.slot_minutes) }))
            });
            setMessage({ type: "success", text: "Schedule saved. Patients can now book these times." });
        } catch (err) {
            setMessage({ type: "error", text: errorMessage(err) });
        }
    };

    return (
        <div className="page-content">
            <PageHeader
                title={isAdmin ? "Doctor schedules" : "My weekly schedule"}
                description="Free appointment times are these working hours minus the slots already booked."
            />

            <Card>
                {isAdmin && (
                    <Field label="Doctor" type="select" value={doctorId} onChange={setDoctorId}
                        options={doctors.map(d => ({ value: String(d.doctor_id), label: `Dr. ${d.first_name} ${d.last_name}` }))} />
                )}

                {doctorId && (
                    <>
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr><th>Day</th><th>Start</th><th>End</th><th>Slot length</th><th /></tr>
                                </thead>
                                <tbody>
                                    {rows.length === 0 && (
                                        <tr><td colSpan={5} className="empty-table">No working hours yet. Add a row.</td></tr>
                                    )}
                                    {rows.map((row, index) => (
                                        <tr key={index}>
                                            <td>
                                                <select aria-label={`Day, row ${index + 1}`} value={row.day_of_week} onChange={e => update(index, "day_of_week", e.target.value)}>
                                                    {DAYS.map((day, i) => <option key={day} value={i}>{day}</option>)}
                                                </select>
                                            </td>
                                            <td><input type="time" aria-label={`Start time, row ${index + 1}`} value={row.start_time} onChange={e => update(index, "start_time", e.target.value)} /></td>
                                            <td><input type="time" aria-label={`End time, row ${index + 1}`} value={row.end_time} onChange={e => update(index, "end_time", e.target.value)} /></td>
                                            <td>
                                                <select aria-label={`Slot length, row ${index + 1}`} value={row.slot_minutes} onChange={e => update(index, "slot_minutes", e.target.value)}>
                                                    {[15, 20, 30, 45, 60].map(m => <option key={m} value={m}>{m} min</option>)}
                                                </select>
                                            </td>
                                            <td>
                                                <button
                                                    className="icon-button danger"
                                                    aria-label={`Remove ${DAYS[row.day_of_week]} ${row.start_time}–${row.end_time}`}
                                                    onClick={() => setRows(rows.filter((_, i) => i !== index))}
                                                >
                                                    <Trash2 size={16} aria-hidden="true" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <Alert type={message.type || "error"}>{message.text}</Alert>
                        <div className="modal-actions">
                            <button className="secondary-button" onClick={() => setRows([...rows, NEW_ROW])}><Plus size={16} aria-hidden="true" /> Add hours</button>
                            <button className="primary-button" onClick={save}>Save schedule</button>
                        </div>
                    </>
                )}
            </Card>
        </div>
    );
}
