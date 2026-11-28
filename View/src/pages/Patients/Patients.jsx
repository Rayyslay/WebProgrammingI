import ResourceManager from "../../components/ResourceManager";
import "./Patients.css";

export default function Patients() {
    return (
        <ResourceManager
            title="Patients"
            singular="Patient"
            endpoint="/patients"
            customClass="patients-page"
            fields={[
                { name: "user_id", label: "User ID", type: "number", required: true },
                { name: "date_of_birth", label: "Date of Birth", type: "date" },
                {
                    name: "gender",
                    label: "Gender",
                    type: "select",
                    options: [
                        { value: "female", label: "Female" },
                        { value: "male", label: "Male" },
                        { value: "other", label: "Other" },
                        { value: "prefer_not_to_say", label: "Prefer not to say" }
                    ]
                },
                { name: "blood_type", label: "Blood Type" },
                { name: "address", label: "Address", type: "textarea" },
                { name: "emergency_contact_name", label: "Emergency Contact Name" },
                { name: "emergency_contact_phone", label: "Emergency Contact Phone" },
                { name: "allergies", label: "Allergies", type: "textarea" }
            ]}
            columns={[
                { key: "id", label: "ID" },
                { key: "user_id", label: "User ID" },
                { key: "date_of_birth", label: "Date of Birth" },
                { key: "gender", label: "Gender" },
                { key: "blood_type", label: "Blood Type" }
            ]}
        />
    );
}