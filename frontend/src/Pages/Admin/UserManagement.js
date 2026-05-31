import React, { useState, useEffect, useMemo } from 'react';
import { useAdmin } from '../../Context/AdminContext';
import {
    UserPlus, Search, Shield, Activity, Mail, MapPin,
    Award, Globe, X, CheckCircle2, AlertCircle, Loader2,
    Stethoscope, Users
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ITEMS_PER_PAGE = 6; // Set to 6 as requested

const UserManagement = () => {
    // ... existing state

    const {
        allDoctors, allPatients, departments,
        registerDoctor, updateStatus, fetchDepartments,
        refreshManagement, loading,
    } = useAdmin();

    const [tab, setTab] = useState('doctors');
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(false);
    const [notification, setNotification] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);


    // ...
    useEffect(() => {
        fetchDepartments();
    }, [fetchDepartments, refreshManagement]);
    // Reset page to 1 whenever tab or search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [tab, search]);


    const filteredUsers = useMemo(() => {
        const list = tab === 'doctors' ? allDoctors : allPatients;
        return list.filter(u => {
            const fullName = `${u.FirstName || ''} ${u.LastName || ''}`.toLowerCase();
            const email = (u.Email || '').toLowerCase();
            return fullName.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
        });
    }, [tab, allDoctors, allPatients, search]);

    // Add this calculation
    const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
    const paginatedUsers = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredUsers, currentPage]);

    const handleUpdate = async (role, id, field, value) => {
        try {
            await updateStatus(role, id, field, value);
            toast.success(`Updated ${field} successfully!`, {
                duration: 4000,
                style: {
                    border: '1px solid #e2e8f0',
                    padding: '16px',
                    color: '#0f172a',
                    borderRadius: '24px',
                    background: '#ffffff',
                    fontWeight: '700',
                    fontSize: '14px',
                    boxShadow: '0 20px 40px -10px rgba(0,0,0,0.05)'
                },
                iconTheme: {
                    primary: '#10b981', // Emerald 500
                    secondary: '#fff',
                },
            });

        } catch (error) {
            toast.error('Could not save changes.');
        }
    };

    return (
        <div className="min-h-screen ">


            <div className="max-w-7xl mx-auto">
                {/* Header */}
                {/* Header Section */}
                <header className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 gap-8">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="h-1 w-12 bg-emerald-500 rounded-full"></span>
                            <span className="text-emerald-600 font-black text-xs uppercase tracking-[0.2em]">Administration</span>
                        </div>
                        <h1 className="text-5xl font-black tracking-tight text-slate-900 bg-clip-text">
                            User <span className="text-slate-400 font-light">Management</span>
                        </h1>
                        <p className="text-slate-500 font-medium text-sm">
                            Monitor credentials and control system access levels.
                        </p>
                    </div>

                    {/* Only show Add Doctor if the Doctors tab is active */}
                    {tab === 'doctors' && (
                        <button
                            onClick={() => setModal(true)}
                            className="group relative bg-slate-900 hover:bg-emerald-600 text-white px-8 py-4 rounded-[22px] font-bold flex items-center justify-center gap-3 transition-all duration-300 active:scale-95 shadow-2xl shadow-slate-200 overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <UserPlus size={20} className="group-hover:rotate-12 transition-transform" />
                            <span>Register New Doctor</span>
                        </button>
                    )}
                </header>

                {/* Unified Action Bar */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 mb-10 bg-white/60 p-2 rounded-[30px] border border-slate-200/50 backdrop-blur-md shadow-sm">

                    {/* Navigation Tabs */}
                    <div className="flex p-1.5 bg-slate-100/50 rounded-[24px] border border-slate-200/40">
                        <button
                            onClick={() => setTab('doctors')}
                            className={`relative flex items-center gap-3 px-8 py-3 rounded-[20px] text-sm font-black transition-all duration-300 ${tab === 'doctors'
                                ? 'bg-white text-emerald-600 shadow-xl shadow-slate-200/50'
                                : 'text-slate-500 hover:text-slate-800'
                                }`}
                        >
                            <Stethoscope size={18} />
                            <span>Doctors</span>
                            <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] ${tab === 'doctors' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 text-slate-500'
                                }`}>
                                {allDoctors.length}
                            </span>
                        </button>

                        <button
                            onClick={() => setTab('patients')}
                            className={`relative flex items-center gap-3 px-8 py-3 rounded-[20px] text-sm font-black transition-all duration-300 ${tab === 'patients'
                                ? 'bg-white text-emerald-600 shadow-xl shadow-slate-200/50'
                                : 'text-slate-500 hover:text-slate-800'
                                }`}
                        >
                            <Users size={18} />
                            <span>Patients</span>
                            <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] ${tab === 'patients' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 text-slate-500'
                                }`}>
                                {allPatients.length}
                            </span>
                        </button>
                    </div>

                    {/* Search with 'X' Clear Button */}
                    <div className="relative group flex-1 max-w-md">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={18} />

                        <input
                            type="text"
                            value={search}
                            placeholder={`Filter ${tab} by name or email...`}
                            className="w-full pl-14 pr-12 py-4 bg-white border border-slate-200 rounded-[22px] focus:ring-4 focus:ring-emerald-500/5 focus:border-emerald-500 outline-none transition-all shadow-sm font-medium"
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-500 rounded-full transition-all"
                            >
                                <X size={14} strokeWidth={3} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Content */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                        <Loader2 className="animate-spin mb-4" size={48} />
                        <p className="font-bold">Syncing Database...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                        {paginatedUsers.map(user => (
                            <div key={user.UserID} className="group relative bg-white border border-slate-200/60 rounded-[35px] p-7 transition-all duration-500 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] hover:-translate-y-1 overflow-hidden">

                                {/* Subtle Background Accent */}
                                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-[100px] -z-10 group-hover:bg-emerald-50 transition-colors duration-500" />

                                <div className="flex justify-between items-start mb-6">
                                    {/* Profile Avatar with Status Ring */}
                                    <div className="relative">
                                        <div className="w-16 h-16 bg-white border-2 border-slate-100 rounded-2xl flex items-center justify-center text-slate-800 font-black text-2xl shadow-sm group-hover:border-emerald-200 group-hover:text-emerald-600 transition-all duration-500">
                                        <img
                src={
                    user.ProfilePhoto && typeof user.ProfilePhoto === 'string' && user.ProfilePhoto.trim() !== ""
                        ? user.ProfilePhoto.startsWith('http')
                            ? user.ProfilePhoto // External Bing URL
                            : `http://localhost:5000${user.ProfilePhoto.startsWith('/') ? '' : '/'}${user.ProfilePhoto}` // /uploads/...
                        : `https://ui-avatars.com/api/?name=${encodeURIComponent(`${user.FirstName || ''} ${user.LastName || ''}`)}&background=ffffff&color=10b981&bold=true`
                }
                alt={`${user.FirstName || ''} ${user.LastName || ''}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                    // Fail-safe check to prevent crashing if the URL points to a broken server image path
                    e.target.onerror = null;
                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(`${user.FirstName || ''} ${user.LastName || ''}`)}&background=ffffff&color=10b981&bold=true`;
                }}
            />
                                        </div>
                                        {/* Floating Status Indicator */}
                                        <div className={`absolute -bottom-1 -right-1 w-5 h-5 border-4 border-white rounded-full ${user.AccountStatus === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                    </div>

                                    {/* Status Toggles Section */}
                                    <div className="flex flex-col gap-3">
                                        <StatusDropdown
                                            label="Account"
                                            value={user.AccountStatus}
                                            options={['Active', 'Blocked']}
                                            onSelect={(v) => handleUpdate(tab === 'doctors' ? 'doctor' : 'patient', tab === 'doctors' ? user.DoctorID : user.PatientID, 'AccountStatus', v)}
                                        />
                                        {tab === 'doctors' && (
                                            <StatusDropdown
                                                label="Visibility"
                                                value={user.AvailabilityStatus}
                                                options={['Enabled', 'Disabled']}
                                                onSelect={(v) => handleUpdate('doctor', user.DoctorID, 'AvailabilityStatus', v)}
                                            />
                                        )}
                                    </div>
                                </div>

                                {/* User Identity */}
                                <div className="mb-6">
                                    <h3 className="text-2xl font-black text-slate-900 tracking-tight group-hover:text-emerald-700 transition-colors">
                                        {user.FirstName} <span className="text-slate-400 font-light">{user.LastName}</span>
                                    </h3>
                                    <div className="flex items-center gap-2 text-slate-400 font-bold text-[11px] uppercase tracking-widest mt-2">
                                        <Mail size={12} className="text-emerald-500" />
                                        <span className="truncate max-w-[200px]">{user.Email}</span>
                                    </div>
                                </div>

                                {/* Meta Data Grid */}
                                <div className="grid grid-cols-2 gap-3 pt-6 border-t border-slate-100">
                                    {tab === 'doctors' ? (
                                        <>
                                            <ProInfoBox icon={<Award size={14} />} label="Specialty" value={user.Specialization} color="blue" />
                                            <ProInfoBox icon={<MapPin size={14} />} label="Location" value={user.ClinicLocation} color="purple" />
                                            <ProInfoBox icon={<Activity size={14} />} label="Experience" value={`${user.YearsOfExperience} Years`} color="emerald" />
                                            <ProInfoBox icon={<Globe size={14} />} label="Languages" value={user.LanguageSpoken} color="orange" />
                                        </>
                                    ) : (
                                        <>
                                            <ProInfoBox icon={<Shield size={14} />} label="Identity" value={user.Gender} color="blue" />
                                            <ProInfoBox icon={<Activity size={14} />} label="Birthday" value={new Date(user.DateOfBirth).toLocaleDateString()} color="emerald" />
                                        </>
                                    )}
                                </div>

                            </div>
                        ))}
                    </div>
                )}
            </div>


            {/* Pagination UI */}

            {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-12 pb-10">
                    {/* Previous Button */}
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        className="p-3 rounded-2xl bg-white border border-slate-200 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-emerald-600 transition-all shadow-sm group"
                    >
                        <ChevronLeft size={20} className="group-active:-translate-x-1 transition-transform" />
                    </button>

                    {/* Page Numbers */}
                    <div className="flex gap-2">
                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i + 1}
                                onClick={() => setCurrentPage(i + 1)}
                                className={`w-12 h-12 rounded-2xl font-black text-sm transition-all ${currentPage === i + 1
                                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200'
                                    : 'bg-white text-slate-400 hover:text-slate-600 border border-slate-200'
                                    }`}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>

                    {/* Next Button */}
                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        className="p-3 rounded-2xl bg-white border border-slate-200 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 hover:text-emerald-600 transition-all shadow-sm group"
                    >
                        <ChevronRight size={20} className="group-active:translate-x-1 transition-transform" />
                    </button>
                </div>
            )}

            {/* Registration Modal */}
            {modal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white w-full max-w-2xl rounded-[40px] p-8 md:p-10 shadow-2xl relative max-h-[90vh] overflow-y-auto">
                        <button onClick={() => setModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600">
                            <X size={24} />
                        </button>
                        <h2 className="text-3xl font-black text-slate-900 mb-8 text-center">Add New Doctor</h2>

                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            const form = e.target;
                            const formData = new FormData(form);
                            const data = Object.fromEntries(formData);

                            const emailExists = allDoctors.some(
                                (doc) => doc.Email.toLowerCase() === data.Email.toLowerCase()
                            );
                        
                            if (emailExists) {
                                return toast.error("This email is already registered to another doctor.", {
                                    style: {
                                        borderRadius: '20px',
                                        fontWeight: '700',
                                        border: '2px solid #ef4444'
                                    },
                                });
                            }

                            
                            try {
                                // This triggers fetchManagementData() inside the context
                                await registerDoctor(data);

                                // PRO TOAST SUCCESS
                                toast.success("Doctor Registered Successfully!", {
                                    style: {
                                        borderRadius: '20px',
                                        background: '#ffffff',
                                        color: '#0f172a',
                                        border: '1px solid #e2e8f0',
                                        fontWeight: '700',
                                    },
                                    iconTheme: {
                                        primary: '#10b981',
                                        secondary: '#fff',
                                    },
                                });

                                setModal(false); // Close the modal
                                form.reset();    // Clear the inputs
                            } catch (err) {
                                //  PRO TOAST ERROR
                                toast.error("Registration failed. Check if email exists.", {
                                    style: {
                                        borderRadius: '20px',
                                        fontWeight: '700',
                                    }
                                });
                            }
                        }} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <input name="FirstName" placeholder="First Name" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold" />
                            <input name="LastName" placeholder="Last Name" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold" />
                            <input name="Email" type="email" placeholder="Email Address" autoComplete="off" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold col-span-full" />
                            <input name="Password" type="password" placeholder="Password" autoComplete="new-password" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold col-span-full" />

                            <select name="DepartmentID" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold">
                                <option value="">Select Dept</option>
                                {departments.map(d => <option key={d.DepartmentID} value={d.DepartmentID}>{d.Name}</option>)}
                            </select>
                            {/* Add this inside the form in UserManagement.js */}
                            <select name="Gender" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold">
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                            <input name="Specialization" placeholder="Specialization" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold" />
                            <input name="ClinicLocation" placeholder="Clinic Location" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold" />
                            <input name="YearsOfExperience" type="number" placeholder="Exp Years" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold" />
                            <input name="LanguageSpoken" placeholder="Language Spoken" required className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-emerald-500 transition-all font-semibold" />
                            <button type="submit" className="col-span-full mt-4 bg-emerald-600 text-white p-4 rounded-2xl font-black text-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100">
                                Register Doctor
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// Internal Components
const StatusDropdown = ({ label, value, options, onSelect }) => (
    <div className="flex flex-col items-end">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1">{label}</span>
        <select
            value={value}
            onChange={(e) => onSelect(e.target.value)}
            className={`text-xs font-bold px-3 py-1 rounded-lg border-none outline-none cursor-pointer ${['Active', 'Enabled'].includes(value) ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                }`}
        >
            {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
    </div>
);

const ProInfoBox = ({ icon, label, value, color }) => {
    const colors = {
        blue: "bg-blue-50 text-blue-600",
        purple: "bg-purple-50 text-purple-600",
        emerald: "bg-emerald-50 text-emerald-600",
        orange: "bg-orange-50 text-orange-600",
    };

    return (
        <div className="flex flex-col gap-1.5 p-3 rounded-2xl bg-slate-50/50 hover:bg-white border border-transparent hover:border-slate-100 transition-all group/info">
            <div className="flex items-center gap-2">
                <div className={`p-1 rounded-md ${colors[color] || 'bg-slate-100'}`}>
                    {icon}
                </div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{label}</span>
            </div>
            <p className="text-[13px] font-bold text-slate-700 truncate px-1">
                {value || 'Not Set'}
            </p>
        </div>
    );
};

export default UserManagement;