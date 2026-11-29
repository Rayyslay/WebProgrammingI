import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import api, { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import PatientForm from "../components/PatientForm";
import { Alert, Card, Field, Loading, PageHeader, formatDate, formatTime, todayIso } from "../components/ui";

// Patient profile + medical record history.
// Used for /patients/:id (doctor, staff, admin) and /my-records (patient, via the patientId prop).
export default function PatientDetail({ patientId: ownId }) {
    const params = useParams();
    const patientId = ownId ?? params.id;
    const [searchParams] = useSearchParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [patient, setPatient] = useState(null);
    const [records, setRecords] = useState([]);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(false);
    const [creating, setCreating] = useState(Boolean(searchParams.get("appointment")));

    const load = useCallback(async () => {
        try {
            const [p, r] = await Promise.all([
                api.get(`/patients/${patientId}`),
                api.get(`/patients/${patientId}/records`)
            ]);
            setPatient(p.data);
            setRecords(r.data);
        } catch (err) {
            setError(errorMessage(err, "Unable to load this patient."));
        }
    }, [patientId]);

    useEffect(() => { load(); }, [load]);

    if (error) return <div className="page-content"><Alert>{error}</Alert></div>;
    if (!patient) return <div className="page-content"><Loading /></div>;

    const isOwn = user.role === "patient";
    const canEdit = !isOwn && (user.role === "staff" || user.role === "admin");

    const save = async (body) => {
        const { data } = await api.patch(`/patients/${patient.patient_id}`, body);
        setPatient(data);
        setEditing(false);
    };

    return (
        <div className="page-content">
            <PageHeader
                title={isOwn ? "My medical records" : `${patient.first_name} ${patient.last_name}`}
                description={isOwn
                    ? "Open a visit to see diagnoses, prescriptions (and request refills) and lab results."
                    : `${patient.user_id ? "Has an online account" : "Walk-in patient without an online account"}. Patient number ${patient.patient_id}.`}
            >
                {canEdit && <button className="secondary-button" onClick={() => setEditing(true)}>Edit details</button>}
                {user.role === "doctor" && <button className="primary-button" onClick={() => setCreating(true)}>New medical record</button>}
            </PageHeader>

            {!isOwn && (
                <Card title="Patient information">
                    <dl className="detail-grid">
                        <div><dt>Date of birth</dt><dd>{formatDate(patient.date_of_birth)}</dd></div>
                        <div><dt>Gender</dt><dd>{patient.gender || "-"}</dd></div>
                        <div><dt>Phone</dt><dd>{patient.phone || "-"}</dd></div>
                        <div><dt>Email</dt><dd>{patient.email || "-"}</dd></div>
                        <div><dt>Blood type</dt><dd>{patient.blood_type || "-"}</dd></div>
                        <div><dt>Address</dt><dd>{patient.address || "-"}</dd></div>
                        <div className="wide"><dt>Allergies</dt><dd className={patient.allergies ? "allergy" : ""}>{patient.allergies || "None recorded"}</dd></div>
                    </dl>
                </Card>
            )}

            <Card title="Medical records" aside={<span className="record-count">{records.length} visits</span>}>
                <DataTable
                    rowKey="record_id"
                    data={records}
                    onRowClick={r => navigate(`/records/${r.record_id}`)}
                    rowLabel={r => `Open visit of ${formatDate(r.visit_date)} with Dr. ${r.doctor_name}`}
                    caption="Medical records"
                    emptyText="No medical records yet."
                    columns={[
                        { key: "visit_date", label: "Visit date", render: r => formatDate(r.visit_date) },
                        { key: "doctor_name", label: "Doctor", render: r => `Dr. ${r.doctor_name}` },
                        { key: "specialization", label: "Specialty" },
                        { key: "diagnoses_summary", label: "Diagnoses" },
                        { key: "treatment_plan", label: "Treatment plan" }
                    ]}
                />
            </Card>

            {editing && (
                <Modal title="Edit patient details" onClose={() => setEditing(false)}>
                    <PatientForm initial={patient} onSubmit={save} onCancel={() => setEditing(false)} />
                </Modal>
            )}

            {creating && user.role === "doctor" && (
                <NewRecordModal
                    patient={patient}
                    doctorId={user.profile?.doctor_id}
                    preselected={searchParams.get("appointment")}
                    onClose={() => setCreating(false)}
                    onSaved={record => navigate(`/records/${record.record_id}`)}
                />
            )}
        </div>
    );
}

function NewRecordModal({ patient, doctorId, preselected, onClose, onSaved }) {
    const [appointments, setAppointments] = useState([]);
    const [form, setForm] = useState({ appointment_id: preselected || "", visit_date: todayIso(), treatment_plan: "", notes: "" });
    const [error, setError] = useState("");
    const set = (key, value) => setForm(previous => ({ ...previous, [key]: value }));

    // The doctor's open appointments with this patient (a record marks the appointment completed)
    useEffect(() => {
        api.get("/appointments", { params: { limit: 100 } }).then(({ data }) => {
            setAppointments(data.filter(a =>
                a.patient_id === patient.patient_id && a.doctor_id === doctorId && ["requested", "scheduled"].includes(a.status)));
        });
    }, [patient.patient_id, doctorId]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        try {
            const { data } = await api.post(`/patients/${patient.patient_id}/records`, {
                ...form,
                appointment_id: form.appointment_id ? Number(form.appointment_id) : undefined
            });
            onSaved(data);
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <Modal title={`New record for ${patient.first_name} ${patient.last_name}`} onClose={onClose}>
            <form onSubmit={handleSubmit}>
                <Alert>{error}</Alert>
                <Field
                    label="Appointment (optional)"
                    type="select"
                    value={form.appointment_id}
                    onChange={v => set("appointment_id", v)}
                    options={appointments.map(a => ({
                        value: String(a.appointment_id),
                        label: `${formatDate(a.appointment_date)} at ${formatTime(a.appointment_time)}, ${a.reason || "no reason given"}`
                    }))}
                />
                <Field label="Visit date" type="date" required value={form.visit_date} onChange={v => set("visit_date", v)} />
                <Field label="Treatment plan" type="textarea" value={form.treatment_plan} onChange={v => set("treatment_plan", v)} />
                <Field label="Notes" type="textarea" value={form.notes} onChange={v => set("notes", v)} />
                <p className="hint">You can add diagnoses, prescriptions and lab tests on the next screen.</p>
                <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
                    <button type="submit" className="primary-button">Create record</button>
                </div>
            </form>
        </Modal>
    );
}
