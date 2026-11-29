import { useState } from "react";
import { errorMessage } from "../services/api";
import { Alert, Field } from "./ui";

export const EMPTY_PATIENT = {
    first_name: "", last_name: "", date_of_birth: "", gender: "", phone: "",
    email: "", address: "", blood_type: "", allergies: ""
};

const GENDERS = [
    { value: "female", label: "Female" },
    { value: "male", label: "Male" },
    { value: "other", label: "Other" }
];
const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(t => ({ value: t, label: t }));

// Patient demographics form (walk-in registration, edit, own profile).
// Empty strings are sent as null so optional fields can be cleared.
export default function PatientForm({ initial, onSubmit, onCancel, submitLabel = "Save", hideEmail = false }) {
    const [form, setForm] = useState(() =>
        Object.fromEntries(Object.keys(EMPTY_PATIENT).map(key => [key, initial?.[key] ?? ""]))
    );
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const set = (key, value) => setForm(previous => ({ ...previous, [key]: value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSaving(true);
        try {
            const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === "" ? null : v]));
            if (hideEmail) delete body.email;
            await onSubmit(body);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <Alert>{error}</Alert>
            <div className="form-grid">
                <Field label="First name" required value={form.first_name} onChange={v => set("first_name", v)} />
                <Field label="Last name" required value={form.last_name} onChange={v => set("last_name", v)} />
                <Field label="Date of birth" type="date" value={form.date_of_birth} onChange={v => set("date_of_birth", v)} />
                <Field label="Gender" type="select" options={GENDERS} value={form.gender} onChange={v => set("gender", v)} />
                <Field label="Phone" value={form.phone} onChange={v => set("phone", v)} />
                {!hideEmail && <Field label="Email" type="email" value={form.email} onChange={v => set("email", v)} />}
                <Field label="Blood type" type="select" options={BLOOD_TYPES} value={form.blood_type} onChange={v => set("blood_type", v)} />
            </div>
            <Field label="Address" value={form.address} onChange={v => set("address", v)} />
            <Field label="Allergies" type="textarea" value={form.allergies} onChange={v => set("allergies", v)} />
            <div className="modal-actions">
                {onCancel && <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>}
                <button type="submit" className="primary-button" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
            </div>
        </form>
    );
}
