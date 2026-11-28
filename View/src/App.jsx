import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import MainLayout from "./Layouts/MainLayout";

import Dashboard from "./pages/Dashboard/Dashboard";
import Patients from "./pages/Patients/Patients";
import Doctors from "./pages/Doctors/Doctors";
import Appointments from "./pages/Appointments/Appointments";
import Departments from "./pages/Departments/Departments";
import Medications from "./pages/Medications/Medications";
import Prescriptions from "./pages/Prescriptions/Prescriptions";
import MedicalRecords from "./pages/MedicalRecords/MedicalRecords";
import Billing from "./pages/Billing/Billing";
import Login from "./pages/Login/Login";
import Register from "./pages/Register";
import PatientPortal from "./pages/Patient/PatientPortal";

import "./App.css";

function ProtectedRoute() {
    const { user } = useAuth();

    return user ? <Outlet /> : <Navigate to="/login" replace />;
}

function GuestRoute({ children }) {
    const { user } = useAuth();

    return user ? <Navigate to={user.role === "patient" ? "/patient/dashboard" : "/"} replace /> : children;
}

function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

            <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                    <Route path="/" element={<RoleHome />} />
                    <Route path="/patients" element={<Patients />} />
                    <Route path="/doctors" element={<Doctors />} />
                    <Route path="/appointments" element={<Appointments />} />
                    <Route path="/departments" element={<Departments />} />
                    <Route path="/medications" element={<Medications />} />
                    <Route path="/prescriptions" element={<Prescriptions />} />
                    <Route path="/medical-records" element={<MedicalRecords />} />
                    <Route path="/billing" element={<Billing />} />
                    <Route path="/patient/dashboard" element={<PatientPortal />} />
                    <Route path="/patient/appointments" element={<PatientPortal section="appointments" />} />
                    <Route path="/patient/medical-records" element={<PatientPortal section="records" />} />
                    <Route path="/patient/prescriptions" element={<PatientPortal section="prescriptions" />} />
                    <Route path="/patient/lab-results" element={<PatientPortal section="labs" />} />
                    <Route path="/patient/documents" element={<PatientPortal section="documents" />} />
                    <Route path="/patient/billing" element={<PatientPortal section="billing" />} />
                    <Route path="/patient/notifications" element={<PatientPortal section="notifications" />} />
                    <Route path="/patient/profile" element={<PatientPortal section="profile" />} />
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

function RoleHome() {
    const { user } = useAuth();
    return user?.role === "patient" ? <Navigate to="/patient/dashboard" replace /> : <Dashboard />;
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}
