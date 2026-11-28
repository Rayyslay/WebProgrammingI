import ResourceManager from "../../components/ResourceManager";
import "./Appointments.css";

export default function Appointments() {
    return (
        <ResourceManager
            title="Appointments"
            singular="Appointment"
            endpoint="/appointments"
            customClass="appointments-page"
            fields={[
                { name: "patient_id", label: "Patient ID", type: "number", required: true },
                { name: "doctor_id", label: "Doctor ID", type: "number", required: true },
                { name: "appointment_at", label: "Appointment Date", type: "datetime-local", required: true },
                { name: "duration_minutes", label: "Duration (minutes)", type: "number", min: 1, defaultValue: 30 },
                {
                    name: "status",
                    label: "Status",
                    type: "select",
                    required: true,
                    defaultValue: "pending",
                    options: [
                        { value: "pending", label: "Pending" },
                        { value: "confirmed", label: "Confirmed" },
                        { value: "completed", label: "Completed" },
                        { value: "cancelled", label: "Cancelled" },
                        { value: "no_show", label: "No show" }
                    ]
                },
                { name: "reason", label: "Reason", type: "textarea" }
            ]}
            columns={[
                { key: "id", label: "ID" },
                { key: "patient_id", label: "Patient ID" },
                { key: "doctor_id", label: "Doctor ID" },
                { key: "appointment_at", label: "Date" },
                { key: "status", label: "Status" }
            ]}
        />
    );
}
