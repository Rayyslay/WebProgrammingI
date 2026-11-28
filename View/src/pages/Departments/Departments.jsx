import ResourceManager from "../../components/ResourceManager";
import "./Departments.css";

export default function Departments() {
    return (
        <ResourceManager
            title="Departments"
            singular="Department"
            endpoint="/departments"
            customClass="departments-page"
            fields={[
                { name: "name", label: "Department Name", required: true },
                { name: "description", label: "Description", type: "textarea" }
            ]}
            columns={[
                { key: "id", label: "ID" },
                { key: "name", label: "Department" },
                { key: "description", label: "Description" }
            ]}
        />
    );
}