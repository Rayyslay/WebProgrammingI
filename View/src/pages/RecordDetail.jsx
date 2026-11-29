import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Plus } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Alert, Card, Loading, PageHeader, StatusBadge, formatDate } from "../components/ui";
import {
    DiagnosisModal,
    EditRecordModal,
    LabOrderModal,
    LabResultModal,
    PrescriptionModal
} from "../components/RecordModals";

// One visit: treatment plan, diagnoses, prescriptions (with items) and lab tests.
// GET /records/{id} returns everything nested.
export default function RecordDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const [record, setRecord] = useState(null);
    const [error, setError] = useState("");
    const [modal, setModal] = useState(null); // "edit" | "diagnosis" | "prescription" | "lab" | { result: labTest }

    const load = useCallback(async () => {
        try {
            const { data } = await api.get(`/records/${id}`);
            setRecord(data);
        } catch (err) {
            setError(errorMessage(err, "Unable to load this record."));
        }
    }, [id]);

    useEffect(() => { load(); }, [load]);

    const act = async (request) => {
        setError("");
        try {
            await request();
            await load();
        } catch (err) {
            setError(errorMessage(err));
        }
    };

    if (!record) return <div className="page-content">{error ? <Alert>{error}</Alert> : <Loading />}</div>;

    const isAuthor = user.role === "doctor" && user.profile?.doctor_id === record.doctor_id;
    const isPatient = user.role === "patient";
    const canRecordResults = ["doctor", "staff", "admin"].includes(user.role);
    const closeAndReload = () => { setModal(null); load(); };

    return (
        <div className="page-content">
            <PageHeader
                title={`Visit on ${formatDate(record.visit_date)}`}
                description={`${record.patient_name}, seen by Dr. ${record.doctor_name}. Record number ${record.record_id}.`}
            >
                {!isPatient && <Link className="secondary-button" to={`/patients/${record.patient_id}`}>Patient file</Link>}
                {isAuthor && <button className="primary-button" onClick={() => setModal("edit")}>Edit plan & notes</button>}
            </PageHeader>

            <Alert>{error}</Alert>

            <div className="two-column">
                <Card title="Treatment plan">
                    <p className="prewrap">{record.treatment_plan || "No treatment plan written."}</p>
                    {record.notes && (<><h3 className="subheading">Notes</h3><p className="prewrap">{record.notes}</p></>)}
                </Card>

                <Card
                    title="Diagnoses"
                    aside={isAuthor && <button className="small-button primary" onClick={() => setModal("diagnosis")}><Plus size={14} aria-hidden="true" /> Add diagnosis</button>}
                >
                    {record.diagnoses.length === 0 ? <p className="hint">No diagnoses yet.</p> : (
                        <ul className="plain-list">
                            {record.diagnoses.map(d => (
                                <li key={d.diagnosis_id}>
                                    {d.icd_code && <span className="code-chip">{d.icd_code}</span>} {d.description}
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            <Card
                title="Prescriptions"
                aside={isAuthor && <button className="small-button primary" onClick={() => setModal("prescription")}><Plus size={14} aria-hidden="true" /> New prescription</button>}
            >
                {record.prescriptions.length === 0 && <p className="hint">No prescriptions for this visit.</p>}
                {record.prescriptions.map(p => (
                    <div key={p.prescription_id} className="sub-card">
                        <div className="sub-card-heading">
                            <strong>Prescription {p.prescription_id}</strong>
                            <StatusBadge status={p.status} />
                            <span className="hint">{p.refills_allowed === 0 ? "No refills left" : `${p.refills_allowed} ${p.refills_allowed === 1 ? "refill" : "refills"} left`}</span>
                            <span className="spacer" />
                            {isPatient && p.refills_allowed > 0 && p.status !== "refill_requested" && p.status !== "expired" && (
                                <button className="small-button primary" onClick={() => act(() => api.post(`/prescriptions/${p.prescription_id}/refill-request`))}>
                                    Request refill
                                </button>
                            )}
                            {isAuthor && p.status === "refill_requested" && (
                                <>
                                    <button className="small-button primary" onClick={() => act(() => api.patch(`/prescriptions/${p.prescription_id}`, { approve: true }))}>Approve refill</button>
                                    <button className="small-button danger" onClick={() => act(() => api.patch(`/prescriptions/${p.prescription_id}`, { approve: false }))}>Deny</button>
                                </>
                            )}
                        </div>
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead><tr><th>Medication</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead>
                                <tbody>
                                    {p.items.map(item => (
                                        <tr key={item.item_id}>
                                            <td>{item.medication_name}</td>
                                            <td>{item.dosage || "-"}</td>
                                            <td>{item.frequency || "-"}</td>
                                            <td>{item.duration || "-"}</td>
                                            <td>{item.instructions || "-"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {p.notes && <p className="hint">Note: {p.notes}</p>}
                    </div>
                ))}
            </Card>

            <Card
                title="Lab tests"
                aside={isAuthor && <button className="small-button primary" onClick={() => setModal("lab")}><Plus size={14} aria-hidden="true" /> Order test</button>}
            >
                {record.lab_tests.length === 0 ? <p className="hint">No lab tests ordered.</p> : (
                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead><tr><th>Test</th><th>Status</th><th>Date</th><th>Result</th><th>Notes</th>{canRecordResults && <th />}</tr></thead>
                            <tbody>
                                {record.lab_tests.map(t => (
                                    <tr key={t.lab_test_id}>
                                        <td>{t.test_name}</td>
                                        <td><StatusBadge status={t.status} /></td>
                                        <td>{formatDate(t.test_date)}</td>
                                        <td className="wrap">{t.result || "Waiting for result"}</td>
                                        <td className="wrap">{t.notes || "-"}</td>
                                        {canRecordResults && (
                                            <td>
                                                <button
                                                    className="small-button"
                                                    onClick={() => setModal({ result: t })}
                                                    aria-label={`${t.status === "completed" ? "Edit" : "Record"} result for ${t.test_name}`}
                                                >
                                                    {t.status === "completed" ? "Edit result" : "Record result"}
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {modal === "edit" && <EditRecordModal record={record} onClose={() => setModal(null)} onSaved={closeAndReload} />}
            {modal === "diagnosis" && <DiagnosisModal recordId={record.record_id} onClose={() => setModal(null)} onSaved={closeAndReload} />}
            {modal === "prescription" && <PrescriptionModal recordId={record.record_id} onClose={() => setModal(null)} onSaved={closeAndReload} />}
            {modal === "lab" && <LabOrderModal recordId={record.record_id} onClose={() => setModal(null)} onSaved={closeAndReload} />}
            {modal?.result && <LabResultModal test={modal.result} onClose={() => setModal(null)} onSaved={closeAndReload} />}
        </div>
    );
}
