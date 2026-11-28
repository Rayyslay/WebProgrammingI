import ResourceManager from "../../components/ResourceManager";
import "./MedicalRecords.css";

export default function MedicalRecords() {
    return (
        <ResourceManager
            title="Medical Records"
            singular="Medical Record"
            endpoint="/medical-records"
            customClass="medical-records-page"
            fields={[
                { name: "patient_id", label: "Patient ID", type: "number", required: true },
                { name: "doctor_id", label: "Doctor ID", type: "number" },
                { name: "record_type", label: "Record Type", required: true },
                { name: "title", label: "Title", required: true },
                { name: "details", label: "Details", type: "textarea", required: true }
            ]}
            columns={[
                { key: "id", label: "ID" },
                { key: "patient_id", label: "Patient ID" },
                { key: "doctor_id", label: "Doctor ID" },
                { key: "record_type", label: "Record Type" },
                { key: "title", label: "Title" },
                { key: "recorded_at", label: "Recorded At" }
            ]}
        />
    );
}