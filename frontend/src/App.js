import { createBrowserRouter, RouterProvider } from "react-router-dom";
import HomePage from "./Pages/HomePage";
import MainLayout from "./Layouts/MainLayout";
import ProviderSearch from "./Pages/Patient/ProviderSearch";
import { ProviderProvider } from "./Context/ProviderContext";
import { AuthProvider } from "./Context/UserContext";
import ProtectedRoute from "./Components/ProtectedRoute";
import DoctorDetail from "./Pages/Patient/DoctorDetail";
import { Toaster } from 'react-hot-toast';
import Login from "./Pages/Login";
import SignUp from "./Pages/SignUp";
import ResetPassword from "./Pages/ResetPassword";
import BookingPage from "./Pages/Patient/BookingPage";
import PatientDashboard from "./Pages/Patient/PatientDashboard";
import { PatientProvider } from "./Context/PatientContext";
import AppointmentHistory from "./Pages/Patient/AppointmentHistory";
import DashboardLayout from "./Layouts/DashboardLayout";
import ResponsiveLayout from "./Layouts/ResponsiveLayout";
import DoctorDashboard from "./Pages/Doctors/DoctorDashboard";
import DoctorSchedule from "./Pages/Doctors/DoctorSchedule";
import DoctorPatients from "./Pages/Doctors/DoctorPatients";
import DoctorSettings from "./Pages/Doctors/DoctorSettings";
import AboutUs from "./Pages/AboutUs";
import ContactUs from "./Pages/ContactUs";
import FAQ from "./Pages/FAQ";
import Unauthorized from "./Pages/UnAuthorized";
import PublicRoute from "./Components/PublicRoute";
import ChatbotWidget from "./Components/ChatbotWidget";
import AdminDashboard from "./Pages/Admin/AdminDashboard";
import { AdminProvider } from "./Context/AdminContext";
import UserManagement from "./Pages/Admin/UserManagement.js";
import PatientHistory from "./Pages/Admin/PatientHistory.js"
import ScheduleManager from "./Pages/Admin/ScheduleManager.js";
import AuthenticatedContact from "./Pages/Patient/AuthenticatedContact.js";

//const { chatReady } = useChatbot();
const router = createBrowserRouter([
  // 1. PUBLIC ONLY 
  {
    path: "/login",
    element: <PublicRoute><Login /></PublicRoute>
  },
  {
    path: "/signup",
    element: <PublicRoute><SignUp /></PublicRoute>
  },
  {
    path: "/reset-password",
    element: <PublicRoute><ResetPassword /></PublicRoute>
  },
  {
    path: "/",
    element: <PublicRoute><HomePage /></PublicRoute>
  },
  { path: "unauthorized", element: <Unauthorized /> },

  // 2. THE DYNAMIC SECTION (Swaps Navbar <-> Sidebar)
  {
    element: <ResponsiveLayout />,
    children: [
      { path: "/about-us", element: <AboutUs /> },
      { path: "/contact-us", element: <ContactUs /> },
      { path: "/faq", element: <FAQ /> },
      { path: "/doctors", element: <ProviderSearch /> },
      { path: "/doctor/:id", element: <DoctorDetail /> },
    ]
  },

  // 3. PRIVATE DASHBOARD ONLY (Always Sidebar)
  {
    element: (
      <ProtectedRoute roles={["Patient"]}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/patient-dashboard", element: <PatientDashboard /> },
      { path: "/appointments", element: <AppointmentHistory /> },
      { path: "/book/:id", element: <BookingPage /> },
      { path: "/patient-support", element: <AuthenticatedContact /> }, // Unique distinct sub-route
    ]
  },


  {
    element: (
      <ProtectedRoute roles={["Doctor"]}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/doctor-dashboard", element: <DoctorDashboard /> }, // Your main overview
      { path: "/doctor-schedule", element: <DoctorSchedule /> },
      { path: "/doctor-patients", element: <DoctorPatients /> },
      { path: "/doctor-settings", element: <DoctorSettings /> },
      { path: "/doctor-support", element: <AuthenticatedContact /> },
      
    ]
  },
  {
    element: (
      <ProtectedRoute roles={["Admin"]}>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/admin-dashboard", element: <AdminDashboard /> },
      { path: "/admin-management", element: <UserManagement /> },
      { path: "/admin-schedulemanager", element: <ScheduleManager /> },
      { path: "/admin-patienthistory", element: <PatientHistory /> },
    ]
  }
]);

function App() {
  return (
    <AuthProvider>
      <ProviderProvider>
        <PatientProvider>
          <AdminProvider>
            <RouterProvider router={router} />
            <ChatbotWidget chatReady={true} />
            <Toaster
  position="top-center"
  gutter={8}
  toastOptions={{
    // Enforces 10 seconds for all standard toasts
    duration: 2500, 
    style: {
      background: '#112116',
      color: '#fff',
      borderRadius: '1rem',
      fontSize: '14px',
      border: '1px solid rgba(25, 230, 94, 0.2)'
    },
    // Explicit safety catch for individual types
    success: {
      duration: 2500,
    },
    error: {
      duration: 2500,
    },
  }}
/>
          </AdminProvider>
        </PatientProvider>
      </ProviderProvider>
    </AuthProvider>
  );
}

export default App;