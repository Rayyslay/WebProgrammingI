import ResourceManager from "../../components/ResourceManager";
import "./Prescriptions.css";

export default function Prescriptions() {
    return (
        <ResourceManager
            title="Prescriptions"
            singular="Prescription"
            endpoint="/prescriptions"
            customClass="prescriptions-page"
            fields={[
                { name: "patient_id", label: "Patient ID", type: "number", required: true },
                { name: "doctor_id", label: "Doctor ID", type: "number", required: true },
                { name: "consultation_id", label: "Consultation ID", type: "number" },
                { name: "medication_id", label: "Medication ID", type: "number", required: true },
                { name: "dosage", label: "Dosage", required: true },
                { name: "frequency", label: "Frequency", required: true },
                { name: "duration", label: "Duration" },
                { name: "instructions", label: "Instructions", type: "textarea" }
            ]}
            columns={[
                { key: "id", label: "ID" },
                { key: "patient_id", label: "Patient ID" },
                { key: "doctor_id", label: "Doctor ID" },
                { key: "medication_id", label: "Medication ID" },
                { key: "dosage", label: "Dosage" },
                { key: "frequency", label: "Frequency" },
                { key: "prescribed_at", label: "Prescribed At" }
            ]}
        />
    );
}