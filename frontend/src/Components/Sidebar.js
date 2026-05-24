import React, { useState, useMemo } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
    LayoutGrid, CalendarDays, Mail, FolderHeart,
    Settings, PlusCircle, Users, Stethoscope,
    LogOut, Menu, X, UserCircle
} from 'lucide-react';
import { MdLocalHospital } from "react-icons/md";
import { useAuth } from '../Context/UserContext';
import { usePatient } from '../Context/PatientContext'; // Import Patient Context
import { useNavigate } from 'react-router-dom';
import { useProviders } from '../Context/ProviderContext';
import toast from 'react-hot-toast';

import { useAdmin } from '../Context/AdminContext';


const Sidebar = () => {
    const { user, logout } = useAuth();
    const { profile } = usePatient(); // Get dynamic profile data
    const { allProviders, provides } = useProviders(); // Pull from ProviderContext
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    const PRIMARY = "#34d399";
    const SECONDARY = "#111816";

    const handleLogout = () => {
        // Clear any existing toasts first, then open a single instance
        toast.dismiss(); 

        toast(
            (t) => (
                <div className="p-1">
                    <p className="mb-4 text-sm font-semibold text-gray-800">
                        Are you sure you want to log out?
                    </p>
                    <div className="flex justify-end gap-3">
                        <button 
                            onClick={() => toast.dismiss(t.id)} 
                            className="px-4 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors uppercase tracking-wider"
                        >
                            Stay
                        </button>
                        <button 
                            onClick={() => {
                                toast.dismiss(t.id);
                                logout(navigate);
                            }}
                            className="px-5 py-1.5 text-xs font-bold text-white bg-[#10B981] rounded-full hover:bg-[#059669] shadow-sm transition-all uppercase tracking-wider"
                        >
                            Log out
                        </button>
                    </div>
                </div>
            ),
            { 
                id: "logout-confirmation-toast", // Keeps it strictly limited to one active on-screen instance
                position: "top-center",
                duration: Infinity, 
                style: {
                    minWidth: '320px',
                    borderRadius: '12px', // Matches your premium card styles
                    background: '#ffffff',
                    border: '1px solid #e5e7eb', // Light minimalist border
                    padding: '16px',
                },
            }
        );

    }

    // Dynamic role handling

    const rawRole = (user?.Role || "Patient").toLowerCase();

    // Find the current doctor's data from the ProviderContext if the role is doctor
   // 1. Find the match
const currentDoctorData = useMemo(() => {
    // We match the logged-in user's ID with the 'UserID' or 'id' in the providers list
    const searchId = user?.DoctorID || user?.UserID || user?.id;

    if (rawRole === 'doctor' && allProviders.length > 0 && searchId) {
        return allProviders.find(doc => 
            Number(doc.UserID || doc.id || doc.DoctorID) === Number(searchId)
        );
    }
    return null;
}, [allProviders, user, rawRole]);


    // Debugging: This will tell you exactly what's wrong in the console
    console.log("Logged In ID:", user?.DoctorID || user?.id);
    console.log("First Provider in List:", allProviders[0]);
    console.log("Matched Result:", currentDoctorData);

    // Create a safe variable for the photo// --- NAME LOGIC ---
// 1. Use the data we already matched in useMemo
let fullName = "User Profile";
let photoURL = "";

if (rawRole === 'doctor') {
    // 1. Determine the best name to show (Doctor Name > Username > "Doctor")
    fullName = currentDoctorData?.name || user?.Username || "Doctor";
    
    // 2. Extract raw photo value
    const drPhoto = currentDoctorData?.image || currentDoctorData?.DoctorPhoto;

    // 3. Check for valid photo string
    if (drPhoto && drPhoto !== "null" && String(drPhoto).trim() !== "") {
        photoURL = drPhoto.startsWith('http') 
            ? drPhoto 
            : `http://localhost:5000${drPhoto}`;
    } else {
        // Fallback to Avatar using the best name found above
        photoURL = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=ffffff&color=34d399&bold=true`;
    }
} else {
    // 1. Patient Name Logic (FirstName+LastName > Username > "Patient")
    const profileName = profile?.FirstName ? `${profile.FirstName} ${profile.LastName}` : null;
    fullName = profileName || user?.Username || "Patient";
    
    const ptPhoto = profile?.ProfilePhoto;
    
    // 2. Check for valid photo string
    if (ptPhoto && ptPhoto !== "null" && String(ptPhoto).trim() !== "") {
        photoURL = ptPhoto.startsWith('http') 
            ? ptPhoto 
            : `http://localhost:5000${ptPhoto}`;
    } else {
        // Fallback to Avatar using the best name found above
        photoURL = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=ffffff&color=34d399&bold=true`;
    }
}

    const menuConfig = {
        patient: {
            links: [
                { name: 'Doctors', path: '/doctors', icon: Users },
                { name: 'Appointments ', path: '/appointments', icon: CalendarDays },
                { name: 'Profile OverView', path: '/patient-dashboard', icon: LayoutGrid },
                { name: 'Contact-Us', path: '/patient-support', icon: Mail },
            ],
            actionLabel: 'New Appointment',
            actionPath: '/doctors',
            statusLabel: 'Active Account '
        },
        doctor: {
            links: [
                { name: 'Overview', path: '/doctor-dashboard', icon: LayoutGrid },
                { name: 'Schedule', path: '/doctor-schedule', icon: CalendarDays },
                { name: 'Patients', path: '/doctor-patients', icon: Users },
                { name: 'Settings', path: '/doctor-settings', icon: Settings },
                { name: 'Contact-Us', path: '/doctor-support', icon: Mail },
            ],
            actionLabel: 'Add Slot',
            actionPath: '/doctor-schedule',
            statusLabel: 'Medical Professional'
        },
         admin: {
                links: [
                    { name: 'Overview', path: '/admin-dashboard', icon: LayoutGrid },
                    { name: 'Manage Users', path: '/admin-management', icon: Users },
                    { name: 'Schedule Manager', path: '/admin-schedulemanager', icon: FolderHeart },
                    { name: 'Patient History', path: '/admin-patienthistory', icon: Settings },
                ],
                actionLabel: 'Manage Users',
                actionPath: '/admin-management',
                statusLabel: 'System Administrator'
                
            }
        };
    


    const currentMenu = menuConfig[rawRole] || menuConfig.patient;

    return (
        <>
            {/* 1. MOBILE HAMBURGER BUTTON */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="xl:hidden fixed top-5 right-5 z-[60] p-3 bg-white rounded-2xl shadow-xl border border-slate-100 text-[#111816]"
                >
                    <Menu size={24} />
                </button>
            )}

            {/* 2. OVERLAY BACKDROP */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[65] xl:hidden "
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* 3. SIDEBAR CONTAINER */}
            <aside className={`
                fixed top-0 left-0 h-screen w-70 flex flex-col bg-white border-r border-slate-100 p-2 z-[70]
                transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1)
                ${isOpen ? "translate-x-0" : "-translate-x-full xl:translate-x-0"}
            `}>

                {/* HEADER: LOGO & CLOSE BUTTON */}
                <div className="flex items-center justify-between mb-10 pt-2">
                    <div className="flex items-center gap-3 group">
                        <div
                            style={{ backgroundColor: PRIMARY }}
                            className="size-10 rounded-xl flex  text-white items-center justify-center  shadow-lg shadow-[#34d399]/20"
                        >
                            <MdLocalHospital className="text-2xl" />
                        </div>
                        <h2 style={{ color: SECONDARY }} className="text-2xl font-black tracking-tighter ">
                            Cura<span style={{ color: PRIMARY }}>Ai</span>
                        </h2>
                    </div>

                    {/* CLOSE BUTTON (On the right) */}
                    <button
                        onClick={() => setIsOpen(false)}
                        className="lg:hidden p-2 text-slate-400 hover:text-red-500 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* DYNAMIC USER CARD */}
                {/* DYNAMIC USER CARD */}
                {/* DYNAMIC USER CARD */}
                {/* DYNAMIC USER CARD */}
                <div className="flex items-center gap-4 px-4 py-2 rounded-[2rem] bg-white border border-slate-100 mb-8 shadow-sm">
                    <div className="shrink-0 relative">
                        <img
                            src={photoURL}
                            className="w-12 h-12 rounded-2xl object-cover border-2 border-slate-50 shadow-sm bg-white"
                            alt="profile"
                        />
                        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white" />
                    </div>
                    <div className="flex flex-col min-w-0">
                        <p className="text-[#111816] font-black text-sm truncate uppercase tracking-tight">
                            {fullName}
                        </p>
                        <p className="text-slate-400 font-bold text-[9px] uppercase tracking-widest">
                            {currentMenu.statusLabel}
                        </p>
                    </div>
                </div>

                {/* NAV LINKS */}
                <nav className="flex-grow space-y-1 overflow-y-auto custom-scrollbar">
                    {currentMenu.links.map((link) => {
                        const Icon = link.icon;
                        return (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                onClick={() => setIsOpen(false)}
                                className={({ isActive }) => `
                                    group flex items-center gap-4 px-5 py-3.5 rounded-2xl font-bold text-[12px] uppercase tracking-[0.15em] transition-all
                                    ${isActive
                                        ? 'bg-[#e0f2f1] text-[#111816]'
                                        : 'text-slate-400 hover:bg-slate-50 hover:text-[#111816]'
                                    }
                                `}
                            >
                                <Icon size={18} strokeWidth={2.5} />
                                {link.name}
                            </NavLink>
                        );
                    })}
                </nav>

                {/* FOOTER ACTIONS */}
               {/* FOOTER ACTIONS */}
<div className="mt-auto pt-6 border-t border-slate-50">
    {/* Change to="/doctors" to the dynamic path below */}
    <Link 
            to={currentMenu.actionPath} 
            className="w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl bg-[#34d399] text-[#111816] font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/10 hover:brightness-105 active:scale-95 transition-all"
   
        >
            <PlusCircle size={18} strokeWidth={2.5} />
            {currentMenu.actionLabel}
        </Link>

    <button
        onClick={handleLogout}
        className="mt-4 flex items-center justify-center gap-2 w-full py-2 text-slate-400 hover:text-red-500 font-black text-[10px] uppercase tracking-[0.2em] transition-colors"
    >
        <LogOut size={14} />
        LOGOUT
    </button>
</div>
            </aside>
        </>
    );
};

export default Sidebar;