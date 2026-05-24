import React from 'react';
import { useAuth } from '../Context/UserContext';
import MainLayout from '../Layouts/MainLayout'; // Your Guest Layout (Navbar)
import DashboardLayout from '../Layouts/DashboardLayout'; // Your Patient Layout (Sidebar)

const ResponsiveLayout = () => {
    const { isAuth, user } = useAuth();

    // If user is logged in as a Patient, use the Dashboard (Sidebar)
    if (isAuth && user?.Role === 'Patient' || isAuth && user?.Role === 'Doctor') {
        return <DashboardLayout />;
    }

    // Otherwise (Guest or Doctor not in portal), use MainLayout (Navbar)
    return <MainLayout />;
};

export default ResponsiveLayout;