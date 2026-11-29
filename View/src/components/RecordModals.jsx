import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import api, { errorMessage } from "../services/api";
import Modal from "./Modal";
import { Alert, Field } from "./ui";

// Forms opened from a medical record: edit, diagnosis, prescription (with items), lab order, lab result

// Shared shape for the small forms below
function FormModal({ title, initial, onClose, onSubmit, children, submitLabel = "Save" }) {
    const [form, setForm] = useState(initial);
    const [error, setError] = useState("");
    const set = (key, value) => setForm(previous => ({ ...previous, [key]: value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        try {
            await onSubmit(form);
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    return (
        <Modal title={title} onClose={onClose}>
            <form onSubmit={handleSubmit}>
                <Alert>{error}</Alert>
                {children(form, set, setForm)}
                <div className="modal-actions">
                    <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
                    <button type="submit" className="primary-button">{submitLabel}</button>
                </div>
            </form>
        </Modal>
    );
}

export function EditRecordModal({ record, onClose, onSaved }) {
    return (
        <FormModal
            title="Edit record"
            initial={{ visit_date: record.visit_date, treatment_plan: record.treatment_plan || "", notes: record.notes || "" }}
            onClose={onClose}
            onSubmit={async form => { await api.patch(`/records/${record.record_id}`, form); onSaved(); }}
        >
            {(form, set) => (
                <>
                    <Field label="Visit date" type="date" required value={form.visit_date} onChange={v => set("visit_date", v)} />
                    <Field label="Treatment plan" type="textarea" value={form.treatment_plan} onChange={v => set("treatment_plan", v)} />
                    <Field label="Notes" type="textarea" value={form.notes} onChange={v => set("notes", v)} />
                </>
            )}
        </FormModal>
    );
}

export function DiagnosisModal({ recordId, onClose, onSaved }) {
    return (
        <FormModal
            title="Add diagnosis"
            submitLabel="Add diagnosis"
            initial={{ icd_code: "", description: "" }}
            onClose={onClose}
            onSubmit={async form => { await api.post(`/records/${recordId}/diagnoses`, { ...form, icd_code: form.icd_code || undefined }); onSaved(); }}
        >
            {(form, set) => (
                <>
                    <Field label="ICD-10 code" placeholder="e.g. J06.9" value={form.icd_code} onChange={v => set("icd_code", v)} />
                    <Field label="Description" type="textarea" required value={form.description} onChange={v => set("description", v)} />
                </>
            )}
        </FormModal>
    );
}

const EMPTY_ITEM = { medication_name: "", dosage: "", frequency: "", duration: "", instructions: "" };

export function PrescriptionModal({ recordId, onClose, onSaved }) {
    return (
        <FormModal
            title="New prescription"
            submitLabel="Create prescription"
            initial={{ refills_allowed: "0", notes: "", items: [{ ...EMPTY_ITEM }] }}
            onClose={onClose}
            onSubmit={async form => {
                await api.post(`/records/${recordId}/prescriptions`, {
                    refills_allowed: Number(form.refills_allowed),
                    notes: form.notes || undefined,
                    items: form.items
                });
                onSaved();
            }}
        >
            {(form, set) => {
                const setItem = (index, key, value) =>
                    set("items", form.items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
                return (
                    <>
                        {form.items.map((item, index) => (
                            <div key={index} className="item-row">
                                <div className="item-row-heading">
                                    <strong>Medication {index + 1}</strong>
                                    {form.items.length > 1 && (
                                        <button type="button" className="icon-button danger" aria-label="Remove medication"
                                            onClick={() => set("items", form.items.filter((_, i) => i !== index))}>
                                            <Trash2 size={15} aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                                <div className="form-grid">
                                    <Field label="Medication" required value={item.medication_name} onChange={v => setItem(index, "medication_name", v)} />
                                    <Field label="Dosage" placeholder="500 mg" value={item.dosage} onChange={v => setItem(index, "dosage", v)} />
                                    <Field label="Frequency" placeholder="3 times a day" value={item.frequency} onChange={v => setItem(index, "frequency", v)} />
                                    <Field label="Duration" placeholder="7 days" value={item.duration} onChange={v => setItem(index, "duration", v)} />
                                </div>
                                <Field label="Instructions" value={item.instructions} onChange={v => setItem(index, "instructions", v)} />
                            </div>
                        ))}
                        <button type="button" className="secondary-button" onClick={() => set("items", [...form.items, { ...EMPTY_ITEM }])}>
                            <Plus size={14} aria-hidden="true" /> Add medication
                        </button>
                        <div className="form-grid">
                            <Field label="Refills allowed" type="number" min={0} max={12} value={form.refills_allowed} onChange={v => set("refills_allowed", v)} />
                            <Field label="Notes" value={form.notes} onChange={v => set("notes", v)} />
                        </div>
                    </>
                );
            }}
        </FormModal>
    );
}

export function LabOrderModal({ recordId, onClose, onSaved }) {
    return (
        <FormModal
            title="Order lab test"
            submitLabel="Order test"
            initial={{ test_name: "", notes: "" }}
            onClose={onClose}
            onSubmit={async form => { await api.post(`/records/${recordId}/lab-tests`, { ...form, notes: form.notes || undefined }); onSaved(); }}
        >
            {(form, set) => (
                <>
                    <Field label="Test name" required placeholder="e.g. Complete blood count" value={form.test_name} onChange={v => set("test_name", v)} />
                    <Field label="Notes" type="textarea" value={form.notes} onChange={v => set("notes", v)} />
                </>
            )}
        </FormModal>
    );
}

export function LabResultModal({ test, onClose, onSaved }) {
    return (
        <FormModal
            title={`Result for ${test.test_name}`}
            submitLabel="Save result"
            initial={{ result: test.result || "", test_date: test.test_date || "", notes: test.notes || "" }}
            onClose={onClose}
            onSubmit={async form => {
                await api.patch(`/lab-tests/${test.lab_test_id}`, { ...form, test_date: form.test_date || undefined });
                onSaved();
            }}
        >
            {(form, set) => (
                <>
                    <Field label="Result" type="textarea" required value={form.result} onChange={v => set("result", v)} />
                    <Field label="Test date" type="date" value={form.test_date} onChange={v => set("test_date", v)} />
                    <Field label="Notes" type="textarea" value={form.notes} onChange={v => set("notes", v)} />
                </>
            )}
        </FormModal>
    );
}
