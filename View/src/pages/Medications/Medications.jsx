import ResourceManager from "../../components/ResourceManager";
import "./Medications.css";

export default function Medications() {
    return (
        <ResourceManager
            title="Medications"
            singular="Medication"
            endpoint="/medications"
            customClass="medications-page"
            fields={[
                { name: "name", label: "Medication Name", required: true },
                { name: "strength", label: "Strength" },
                { name: "form", label: "Form" },
                { name: "description", label: "Description", type: "textarea" }
            ]}
            columns={[
                { key: "id", label: "ID" },
                { key: "name", label: "Medication" },
                { key: "form", label: "Form" },
                { key: "strength", label: "Strength" },
                { key: "is_active", label: "Active" }
            ]}
        />
    );
}