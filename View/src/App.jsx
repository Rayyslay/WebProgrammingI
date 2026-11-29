import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import MainLayout from "./Layouts/MainLayout";
import { Loading } from "./components/ui";

import Login from "./pages/Login/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Appointments from "./pages/Appointments";
import Doctors from "./pages/Doctors";
import Schedule from "./pages/Schedule";
import Patients from "./pages/Patients";
import PatientDetail from "./pages/PatientDetail";
import RecordDetail from "./pages/RecordDetail";
import StaffClinic from "./pages/StaffClinic";
import Profile from "./pages/Profile";

import "./App.css";

// Signed-in users only; `roles` limits the page to some roles
function ProtectedRoute({ roles }) {
    const { user, ready } = useAuth();
    if (!ready) return <Loading text="Loading your workspace…" />;
    if (!user) return <Navigate to="/login" replace />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
    return <Outlet />;
}

function GuestRoute({ children }) {
    const { user, ready } = useAuth();
    if (!ready) return <Loading />;
    return user ? <Navigate to="/" replace /> : children;
}

function MyRecords() {
    const { user } = useAuth();
    return <PatientDetail patientId={user.profile?.patient_id} />;
}

function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

            <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/appointments" element={<Appointments />} />
                    <Route path="/doctors" element={<Doctors />} />
                    <Route path="/records/:id" element={<RecordDetail />} />
                    <Route path="/profile" element={<Profile />} />

                    <Route element={<ProtectedRoute roles={["patient"]} />}>
                        <Route path="/my-records" element={<MyRecords />} />
                    </Route>
                    <Route element={<ProtectedRoute roles={["doctor", "admin"]} />}>
                        <Route path="/schedule" element={<Schedule />} />
                    </Route>
                    <Route element={<ProtectedRoute roles={["doctor", "staff", "admin"]} />}>
                        <Route path="/patients" element={<Patients />} />
                        <Route path="/patients/:id" element={<PatientDetail />} />
                    </Route>
                    <Route element={<ProtectedRoute roles={["admin"]} />}>
                        <Route path="/staff" element={<StaffClinic />} />
                    </Route>
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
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
