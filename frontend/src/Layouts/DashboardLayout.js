import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Components/Sidebar'; // The universal sidebar we built


const DashboardLayout = () => {
    return (
        <div className="flex min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50">
            {/* 1. Sidebar Component */}
            <Sidebar />

            {/* 2. Main Content Wrapper - Added flex-1 and w-full */}
            <div className="flex-1 w-full transition-all duration-300 xl:pl-48">

                {/* 3. Inner Container - Removed max-w-7xl to allow full width */}
                <div className="w-full pt-5 px-5 py-12 sm:px-6 md:px-5 xl:pl-16 xl:ml-2">
                    <Outlet />
                </div>
            
            </div>
          
        </div>
    );
};


export default DashboardLayout;

