import "./Footer.css";

export default function Footer() {
    return (
        <footer className="footer">
            <span>© {new Date().getFullYear()} CarePoint Clinic Portal</span>
            <span>Healthcare Management System</span>
        </footer>
    );
}