import ResourceManager from "../../components/ResourceManager";
import "./Doctors.css";

export default function Doctors() {
    return (
        <ResourceManager
            title="Doctors"
            singular="Doctor"
            endpoint="/doctors"
            customClass="doctors-page"
            fields={[
                { name: "user_id", label: "User ID", type: "number", required: true },
                { name: "department_id", label: "Department ID", type: "number" },
                { name: "specialization", label: "Specialization", required: true },
                { name: "license_number", label: "License Number" },
                { name: "bio", label: "Bio", type: "textarea" },
                { name: "consultation_fee", label: "Consultation Fee", type: "number", min: 0, step: "0.01", defaultValue: 0 }
            ]}
            columns={[
                { key: "id", label: "ID" },
                { key: "user_id", label: "User ID" },
                { key: "department_id", label: "Department ID" },
                { key: "specialization", label: "Specialization" },
                { key: "license_number", label: "License Number" },
                { key: "consultation_fee", label: "Consultation Fee" }
            ]}
        />
    );
}