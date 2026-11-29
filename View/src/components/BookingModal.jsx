import { useEffect, useState } from "react";
import api, { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Modal from "./Modal";
import { Alert, Field, todayIso } from "./ui";

// Book a new appointment, or reschedule one when `appointment` is given.
// Patients book for themselves; staff/admin also pick the patient.
export default function BookingModal({ doctorId, appointment, onClose, onSaved }) {
    const { user } = useAuth();
    const isPatient = user.role === "patient";
    const rescheduling = Boolean(appointment);

    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const [patientSearch, setPatientSearch] = useState("");
    const [form, setForm] = useState({
        doctor_id: String(appointment?.doctor_id ?? doctorId ?? ""),
        patient_id: "",
        appointment_date: appointment?.appointment_date ?? "",
        appointment_time: "",
        reason: appointment?.reason ?? ""
    });
    const [slots, setSlots] = useState([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const set = (key, value) => setForm(previous => ({ ...previous, [key]: value }));

    useEffect(() => {
        api.get("/doctors", { params: { limit: 100 } }).then(({ data }) => setDoctors(data)).catch(() => {});
    }, []);

    // Staff / admin: search patients to book for
    useEffect(() => {
        if (isPatient || rescheduling) return undefined;
        const timer = setTimeout(() => {
            api.get("/patients", { params: { search: patientSearch || undefined, limit: 50 } })
                .then(({ data }) => setPatients(data))
                .catch(() => {});
        }, 250);
        return () => clearTimeout(timer);
    }, [patientSearch, isPatient, rescheduling]);

    // Free slots for the chosen doctor and date
    useEffect(() => {
        set("appointment_time", "");
        if (!form.doctor_id || !form.appointment_date) {
            setSlots([]);
            return;
        }
        setSlotsLoading(true);
        api.get(`/doctors/${form.doctor_id}/availability`, { params: { date: form.appointment_date } })
            .then(({ data }) => setSlots(data.slots))
            .catch(err => setError(errorMessage(err)))
            .finally(() => setSlotsLoading(false));
    }, [form.doctor_id, form.appointment_date]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        if (!form.appointment_time) {
            setError("Pick a free time slot.");
            return;
        }
        setSaving(true);
        try {
            if (rescheduling) {
                await api.patch(`/appointments/${appointment.appointment_id}`, {
                    appointment_date: form.appointment_date,
                    appointment_time: form.appointment_time,
                    ...(isPatient ? { reason: form.reason } : {})
                });
            } else {
                await api.post("/appointments", {
                    doctor_id: Number(form.doctor_id),
                    patient_id: isPatient ? undefined : Number(form.patient_id),
                    appointment_date: form.appointment_date,
                    appointment_time: form.appointment_time,
                    reason: form.reason || undefined
                });
            }
            onSaved();
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal title={rescheduling ? "Reschedule appointment" : "Book an appointment"} onClose={onClose}>
            <form onSubmit={handleSubmit}>
                <Alert>{error}</Alert>

                {!isPatient && !rescheduling && (
                    <>
                        <Field label="Find patient" value={patientSearch} onChange={setPatientSearch} placeholder="Name, phone or email" />
                        <Field
                            label="Patient"
                            type="select"
                            required
                            value={form.patient_id}
                            onChange={v => set("patient_id", v)}
                            options={patients.map(p => ({ value: String(p.patient_id), label: `${p.first_name} ${p.last_name}${p.phone ? `, ${p.phone}` : ""}` }))}
                        />
                    </>
                )}

                <Field
                    label="Doctor"
                    type="select"
                    required
                    disabled={rescheduling}
                    value={form.doctor_id}
                    onChange={v => set("doctor_id", v)}
                    options={doctors.map(d => ({ value: String(d.doctor_id), label: `Dr. ${d.first_name} ${d.last_name} (${d.specialization || "General practice"})` }))}
                />
                <Field label="Date" type="date" required min={todayIso()} value={form.appointment_date} onChange={v => set("appointment_date", v)} />

                <div className="form-group" role="group" aria-labelledby="slot-label">
                    <span className="field-label" id="slot-label">Time<span className="required-mark" aria-hidden="true"> *</span></span>
                    {!form.doctor_id || !form.appointment_date ? (
                        <p className="hint">Choose a doctor and a date to see free times.</p>
                    ) : slotsLoading ? (
                        <p className="hint" role="status">Checking availability…</p>
                    ) : slots.length === 0 ? (
                        <p className="hint" role="status">No free times that day. The doctor may not work on this day, or it is fully booked.</p>
                    ) : (
                        <div className="slot-grid">
                            {slots.map(slot => (
                                <button
                                    type="button"
                                    key={slot.time}
                                    aria-pressed={form.appointment_time === slot.time}
                                    className={`slot-button ${form.appointment_time === slot.time ? "selected" : ""}`}
                                    onClick={() => set("appointment_time", slot.time)}
                                >
                                    {slot.time}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {(isPatient || !rescheduling) && (
                    <Field label="Reason for visit" type="textarea" value={form.reason} onChange={v => set("reason", v)} />
                )}

                <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
                    <button type="submit" className="primary-button" disabled={saving}>
                        {saving ? "Saving…" : rescheduling ? "Reschedule" : "Book appointment"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
