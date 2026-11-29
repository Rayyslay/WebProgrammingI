import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../services/api";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { Alert, Card, Field, PageHeader, formatDate } from "../components/ui";

const POSITIONS = ["receptionist", "nurse", "lab technician", "manager"].map(p => ({ value: p, label: p }));

// Admin: clinic details, its staff, add / edit staff members
export default function StaffClinic() {
    const [clinics, setClinics] = useState([]);
    const [clinicId, setClinicId] = useState("");
    const [staff, setStaff] = useState([]);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState(null); // {} = new, row = edit

    useEffect(() => {
        api.get("/clinics").then(({ data }) => {
            setClinics(data);
            if (data[0]) setClinicId(String(data[0].clinic_id));
        }).catch(err => setError(errorMessage(err)));
    }, []);

    const loadStaff = useCallback(async () => {
        if (!clinicId) return;
        try {
            const { data } = await api.get(`/clinics/${clinicId}/staff`);
            setStaff(data);
        } catch (err) {
            setError(errorMessage(err));
        }
    }, [clinicId]);

    useEffect(() => { loadStaff(); }, [loadStaff]);

    const clinic = clinics.find(c => String(c.clinic_id) === clinicId);

    return (
        <div className="page-content">
            <PageHeader title="Staff & clinic" description="Clinic details and the staff accounts that work there.">
                <button className="primary-button" onClick={() => setEditing({})}>Add staff member</button>
            </PageHeader>
            <Alert>{error}</Alert>

            {clinics.length > 1 && (
                <Field label="Clinic" type="select" value={clinicId} onChange={setClinicId}
                    options={clinics.map(c => ({ value: String(c.clinic_id), label: c.name }))} />
            )}

            {clinic && (
                <Card title={clinic.name}>
                    <dl className="detail-grid">
                        <div><dt>Phone</dt><dd>{clinic.phone || "-"}</dd></div>
                        <div><dt>Email</dt><dd>{clinic.email || "-"}</dd></div>
                        <div><dt>Address</dt><dd>{clinic.address || "-"}</dd></div>
                        <div><dt>Since</dt><dd>{formatDate(String(clinic.created_at).slice(0, 10))}</dd></div>
                    </dl>
                </Card>
            )}

            <Card title="Staff members" aside={<span className="record-count">{staff.length} people</span>}>
                <DataTable
                    rowKey="staff_id"
                    data={staff}
                    emptyText="No staff members yet."
                    actions={s => <button className="small-button" onClick={() => setEditing(s)}>Edit</button>}
                    columns={[
                        { key: "name", label: "Name", render: s => `${s.first_name} ${s.last_name}` },
                        { key: "position", label: "Position" },
                        { key: "email", label: "Login email" },
                        { key: "phone", label: "Phone" }
                    ]}
                />
            </Card>

            {editing && (
                <StaffModal
                    member={editing}
                    clinics={clinics}
                    defaultClinicId={clinicId}
                    onClose={() => setEditing(null)}
                    onSaved={() => { setEditing(null); loadStaff(); }}
                />
            )}
        </div>
    );
}

function StaffModal({ member, clinics, defaultClinicId, onClose, onSaved }) {
    const isNew = !member.staff_id;
    const [form, setForm] = useState({
        email: "", password: "",
        clinic_id: String(member.clinic_id ?? defaultClinicId),
        first_name: member.first_name ?? "",
        last_name: member.last_name ?? "",
        position: member.position ?? "",
        phone: member.phone ?? ""
    });
    const [error, setError] = useState("");
    const set = (key, value) => setForm(previous => ({ ...previous, [key]: value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        try {
            const body = { ...form, clinic_id: Number(form.clinic_id) };
            if (isNew) {
                await api.post("/staff", body);
            } else {
                delete body.email;
                delete body.password;
                await api.patch(`/staff/${member.staff_id}`, body);
            }
            onSaved();
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <Modal title={isNew ? "Add staff member" : `Edit ${member.first_name} ${member.last_name}`} onClose={onClose}>
            <form onSubmit={handleSubmit}>
                <Alert>{error}</Alert>
                <div className="form-grid">
                    <Field label="First name" required value={form.first_name} onChange={v => set("first_name", v)} />
                    <Field label="Last name" required value={form.last_name} onChange={v => set("last_name", v)} />
                    {isNew && <Field label="Login email" type="email" required value={form.email} onChange={v => set("email", v)} />}
                    {isNew && <Field label="Temporary password" type="password" required minLength={8} value={form.password} onChange={v => set("password", v)} />}
                    <Field label="Position" type="select" options={POSITIONS} value={form.position} onChange={v => set("position", v)} />
                    <Field label="Phone" value={form.phone} onChange={v => set("phone", v)} />
                    <Field label="Clinic" type="select" required value={form.clinic_id} onChange={v => set("clinic_id", v)}
                        options={clinics.map(c => ({ value: String(c.clinic_id), label: c.name }))} />
                </div>
                <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
                    <button type="submit" className="primary-button">{isNew ? "Add staff member" : "Save changes"}</button>
                </div>
            </form>
        </Modal>
    );
}
