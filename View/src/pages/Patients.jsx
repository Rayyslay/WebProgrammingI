import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import api, { errorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { Alert, Card, Loading, PageHeader, formatDate } from "../components/ui";
import PatientForm, { EMPTY_PATIENT } from "../components/PatientForm";

export default function Patients() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [adding, setAdding] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/patients", { params: { search: search || undefined, limit: 100 } });
            setPatients(data);
        } catch (err) {
            setError(errorMessage(err, "Unable to load patients."));
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const timer = setTimeout(load, 250);
        return () => clearTimeout(timer);
    }, [load]);

    const canRegister = user.role === "staff" || user.role === "admin";

    const register = async (form) => {
        const { data } = await api.post("/patients", form);
        setAdding(false);
        navigate(`/patients/${data.patient_id}`);
    };

    return (
        <div className="page-content">
            <PageHeader title="Patients" description="Search by name, phone or email. Open a patient to see their records.">
                {canRegister && <button className="primary-button" onClick={() => setAdding(true)}>Register walk-in</button>}
            </PageHeader>

            <div className="search-box">
                <Search size={18} aria-hidden="true" />
                <input type="search" aria-label="Search patients by name, phone or email" placeholder="Search patients" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <Card>
                <Alert>{error}</Alert>
                {loading ? <Loading /> : (
                    <DataTable
                        rowKey="patient_id"
                        data={patients}
                        onRowClick={p => navigate(`/patients/${p.patient_id}`)}
                        rowLabel={p => `Open ${p.first_name} ${p.last_name}`}
                        caption="Patients"
                        columns={[
                            { key: "name", label: "Name", render: p => `${p.first_name} ${p.last_name}` },
                            { key: "date_of_birth", label: "Date of birth", render: p => formatDate(p.date_of_birth) },
                            { key: "phone", label: "Phone" },
                            { key: "email", label: "Email" },
                            { key: "account", label: "Account", render: p => (p.user_id ? "Online" : "Walk-in") }
                        ]}
                    />
                )}
            </Card>

            {adding && (
                <Modal title="Register walk-in patient" onClose={() => setAdding(false)}>
                    <PatientForm initial={EMPTY_PATIENT} submitLabel="Register patient" onSubmit={register} onCancel={() => setAdding(false)} />
                </Modal>
            )}
        </div>
    );
}
