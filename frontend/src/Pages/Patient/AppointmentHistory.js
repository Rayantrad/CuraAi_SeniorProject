import React, { useEffect, useState, useMemo } from 'react';
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from 'framer-motion';
import {
    MdDeleteOutline,
    MdQrCode2, MdPayments, MdCalendarToday,
    MdEvent, MdAccessTime, MdLocationOn, MdDescription,
    MdCheckCircle, MdHistory, MdClose, MdPrint, MdMedication, MdChevronRight, MdLocalHospital
} from 'react-icons/md';
import { usePatient } from '../../Context/PatientContext';
import { useProviders } from '../../Context/ProviderContext';
import html2pdf from 'html2pdf.js';


const AppointmentHistory = () => {
    const { profile, appointments, fetchAppointments, cancelAppointment, onDeleteRecord } = usePatient();
    const { allProviders } = useProviders();
    const [filter, setFilter] = useState('All');
    const [timeFilter, setTimeFilter] = useState('All Time');
    const [selectedAppt, setSelectedAppt] = useState(null);
    const [searchQuery, setSearchQuery] = useState(''); //[cite: 3]

    useEffect(() => {
        if (profile?.PatientID) fetchAppointments();
    }, [profile?.PatientID]);

    const hydratedData = useMemo(() => {
        const list = Array.isArray(appointments) ? appointments : [];
        return list.map(appt => {
            const doc = allProviders.find(d => String(d.DoctorID) === String(appt.DoctorID) || String(d.id) === String(appt.DoctorID));

            let finalPhoto = "/default-doctor.png";
            if (doc?.image || appt.DoctorPhoto) {
                const photoSource = doc?.image || appt.DoctorPhoto;
                finalPhoto = photoSource.startsWith('http') ? photoSource : `http://localhost:5000${photoSource}`;
            }

            return {
                ...appt,
                DoctorName: doc?.name || appt.DoctorName || "Unknown Doctor",
                DoctorPhoto: finalPhoto,
                DoctorLocation: doc?.address || appt.address || "Clinic Location",
                Specialization: doc?.specialty || appt.Specialization || "Medical Specialist",
                Medicines: Array.isArray(appt.Medicines) ? appt.Medicines : []
            };
        });
    }, [appointments, allProviders]);

    const [activeFilter, setActiveFilter] = useState('All Activity');

    // const filteredData = useMemo(() => {
    //     return hydratedData.filter(appt => {
    //         const status = appt.Status?.trim();
    //         const apptDate = new Date(appt.Date);
    //         const today = new Date();
    //         today.setHours(0, 0, 0, 0);

    //         const diffTime = apptDate - today;
    //         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    //         // Unified Meaningful Logic
    //         if (activeFilter === 'Upcoming') return status === 'Scheduled';
    //         if (activeFilter === 'This Week') return status === 'Scheduled' && diffDays >= 0 && diffDays <= 7;
    //         if (activeFilter === 'History') return status === 'Completed' || status === 'Cancelled';

    //         return true; // 'All Activity'
    //     });
    // }, [hydratedData, activeFilter]);



    const filteredData = useMemo(() => {
        return hydratedData.filter(appt => {
            const status = appt.Status?.trim();
            const apptDate = new Date(appt.Date);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const diffTime = apptDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            // Existing Tab Filters
            let matchesTab = true;
            if (activeFilter === 'Upcoming') matchesTab = status === 'Scheduled';
            else if (activeFilter === 'This Week') matchesTab = status === 'Scheduled' && diffDays >= 0 && diffDays <= 7;
            else if (activeFilter === 'History') matchesTab = status === 'Completed' || status === 'Cancelled';

            // New Search Filter[cite: 3]
            const searchLower = searchQuery.toLowerCase();
            const matchesSearch =
                appt.DoctorName?.toLowerCase().includes(searchLower) ||
                appt.Specialization?.toLowerCase().includes(searchLower) ||
                appt.FinalDiagnosis?.toLowerCase().includes(searchLower) ||
                appt.Title?.toLowerCase().includes(searchLower);

            return matchesTab && matchesSearch;
        });
    }, [hydratedData, activeFilter, searchQuery]);


    const stats = {
        total: hydratedData.length,
        upcoming: hydratedData.filter(a => a.Status?.trim() === 'Scheduled').length,
        completed: hydratedData.filter(a => a.Status?.trim() === 'Completed').length
    };



    return (
        <div className="min-h-screen ">
            <div className=" mx-auto">

                {/* Header & Combined Filters */}
                {/* Header & Unified Filter */}
                {/* Replace your Header & Unified Filter section with this */}
                {/* Header & Unified Filter Section */}
                <div className="flex flex-col gap-6 mb-16">
                    {/* ZONE 1: Hero Header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100">
                        <div className="space-y-1">

                            <h1 className="text-6xl font-black text-slate-900 tracking-tighter leading-none">
                                Appointments <span className="text-emerald-400">History</span>
                            </h1>
                            <p className="text-xs font-bold pt-3 text-slate-400 max-w-md">
                                View your clinical records, track upcoming visits.
                            </p>
                        </div>
                    </div>

                    {/* ZONE 2: Premium Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <StatCard icon={<MdHistory />} label="Total Records" value={stats.total} theme="blue" />
                        <StatCard icon={<MdAccessTime />} label="Scheduled" value={stats.upcoming} theme="emerald" />
                        <StatCard icon={<MdCheckCircle />} label="Successful" value={stats.completed} theme="cyan" />
                    </div>

                    {/* ZONE 3: Action Glass-Bar (Search & Filters) */}
                    <div className="relative group ">
                        {/* Subtle Background Glow */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-100 to-blue-100 rounded-[3rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>

                        <div className="relative flex flex-col lg:flex-row items-center justify-between gap-6 bg-white/80 backdrop-blur-xl p-4 rounded-[2.5rem] border border-white shadow-xl shadow-slate-200/50">

                            {/* Search Container */}
                            <div className="relative w-full lg:w-[450px]">
                                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none group-focus-within:text-emerald-500 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                                </div>

                                <input
                                    type="text"
                                    placeholder="Search by doctor, specialization, or diagnosis..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-slate-50/50 border-none rounded-[1.8rem] pl-14 pr-12 py-5 text-[13px] font-bold text-slate-700 placeholder:text-slate-400 focus:ring-4 focus:ring-emerald-500/5 focus:bg-white transition-all shadow-inner"
                                />

                                {/* Clear "X" Button */}
                                <AnimatePresence>
                                    {searchQuery && (
                                        <motion.button
                                            initial={{ opacity: 0, x: 10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 10 }}
                                            onClick={() => setSearchQuery('')}
                                            className="absolute right-4 top-4 -translate-y-1/2 p-2 bg-slate-200/50 hover:bg-rose-500 hover:text-white text-slate-500 rounded-xl transition-all"
                                        >
                                            <MdClose size={16} />
                                        </motion.button>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Filter Tabs */}
                            <div className="flex bg-slate-100/50 p-1.5 rounded-[2rem] border border-slate-100 w-full lg:w-auto overflow-x-auto no-scrollbar">
                                {[
                                    { id: 'All Activity', label: 'All' },
                                    { id: 'Upcoming', label: 'Upcoming' },
                                    { id: 'This Week', label: 'This Week' },
                                    { id: 'History', label: 'Completed' }
                                ].map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveFilter(tab.id)}
                                        className={`whitespace-nowrap px-8 py-3.5 rounded-[1.6rem] text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeFilter === tab.id
                                                ? 'bg-white text-emerald-500 shadow-md scale-[1.02] ring-1 ring-slate-100'
                                                : 'text-slate-400 hover:text-slate-600 hover:bg-white/40'
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
                {/* List Container */}
                <div className="flex flex-col gap-6">
                    {filteredData.length > 0 ? (
                        filteredData.map((appt) => (
                            <AppointmentCard
                                key={appt.AppointmentID}
                                appt={appt}
                                onOpenPrescription={() => setSelectedAppt(appt)}
                                onCancel={() => cancelAppointment(appt.AppointmentID)}
                                onDeleteRecord={onDeleteRecord}
                            />
                        ))
                    ) : (
                        <div className="bg-white rounded-[3rem] p-24 text-center border border-slate-100 shadow-sm">
                            <h2 className="text-slate-400 font-black uppercase tracking-widest text-sm">No appointments found</h2>
                        </div>
                    )}
                </div>
            </div>

            {selectedAppt && (
                <PrescriptionModal
                    isOpen={!!selectedAppt}
                    onClose={() => setSelectedAppt(null)}
                    appt={selectedAppt}
                />
            )}
        </div>
    );
};

const StatCard = ({ icon, label, value, theme }) => {
    // Theme configurations with gradient highlights
    const themes = {
        blue: {
            text: "text-blue-600",
            bg: "bg-blue-50/40",
            border: "border-blue-100/50",
            glow: "group-hover:shadow-blue-200/50",
            accent: "from-blue-400 to-blue-600"
        },
        emerald: {
            text: "text-emerald-600",
            bg: "bg-emerald-50/40",
            border: "border-emerald-100/50",
            glow: "group-hover:shadow-emerald-200/50",
            accent: "from-emerald-400 to-emerald-600"
        },
        cyan: {
            text: "text-cyan-600",
            bg: "bg-cyan-50/40",
            border: "border-cyan-100/50",
            glow: "group-hover:shadow-cyan-200/50",
            accent: "from-cyan-400 to-cyan-600"
        }
    };

    const t = themes[theme];

    return (
        <div className={`group relative overflow-hidden bg-white/60 backdrop-blur-md p-8 rounded-[2.5rem] border ${t.border} shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] ${t.glow} transition-all duration-500 hover:-translate-y-1`}>

            {/* Subtle Inner Glow Decoration */}
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br ${t.accent} opacity-[0.03] rounded-full blur-2xl group-hover:opacity-10 transition-opacity`} />

            <div className="flex items-center gap-6 relative z-10">
                {/* Icon Container with Glass Effect */}
                <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-3xl shrink-0 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 ${t.bg} ${t.text} border ${t.border} shadow-inner`}>
                    {icon}
                </div>

                <div className="flex flex-col gap-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 leading-none">
                        {label}
                    </p>
                    <div className="flex items-baseline gap-2">
                        <p className="text-3xl font-black text-slate-900 tracking-tight leading-none">
                            {value}
                        </p>

                    </div>
                </div>
            </div>

        </div>
    );
};





const AppointmentCard = ({ appt, onOpenPrescription, onCancel, onDeleteRecord }) => {
    const status = appt.Status?.trim();

    // 1. Logic for the 24-hour "Post-Booking" Cancellation window
    // This calculates 24 hours from the SECOND the record was created in your DB
    // const cancelInfo = useMemo(() => {
    //     if (status !== 'Scheduled' || !appt.CreatedAt) return { canCancel: false, hoursLeft: 0 };

    //     const bookingTime = new Date(appt.CreatedAt);
    //     const now = new Date();
    //     const appointmentDate = new Date(appt.Date).toDateString(); 
    //      const today = now.toDateString();

    //     // Total milliseconds allowed (24 hours)
    //     const totalAllowedMs = 24 * 60 * 60 * 1000;
    //     const msPassed = now.getTime() - bookingTime.getTime();
    //     const msLeft = totalAllowedMs - msPassed;

    //     // Convert remaining MS to Hours and Minutes
    //     const hoursLeft = Math.floor(msLeft / (1000 * 60 * 60));
    //     const minsLeft = Math.floor((msLeft % (1000 * 60 * 60)) / (1000 * 60));

    //     return {
    //         canCancel: msPassed <= totalAllowedMs,
    //         timeLeft: `${hoursLeft}h ${minsLeft}m` // This will show "23h 45m"
    //     };
    // }, [appt.CreatedAt, status]);


    // const cancelInfo = useMemo(() => {
    //     // 1. Basic Guard: If it's already cancelled or completed, stop.
    //     // Use toLowerCase to avoid "Scheduled" vs "scheduled" bugs
    //     const currentStatus = status?.toLowerCase();
    //     if (currentStatus !== 'scheduled' || !appt.CreatedAt) {
    //         return { canCancel: false, timeLeft: "" };
    //     }

    //     const now = new Date();
    //     const bookingTime = new Date(appt.CreatedAt);

    //     // 2. Rule: 24h Grace Period (Matching Backend)
    //     const msPassed = now.getTime() - bookingTime.getTime();
    //     const totalAllowedMs = 24 * 60 * 60 * 1000;
    //     const isWithin24h = msPassed <= totalAllowedMs;

    //     // 3. Rule: 2h Before Appointment (Matching Backend)
    //     // We handle the date string safely here
    //     const cleanDate = appt.Date.split('T')[0];
    //     const apptFullDateTime = new Date(`${cleanDate}T${appt.Time}`);
    //     const msUntilAppt = apptFullDateTime.getTime() - now.getTime();
    //     const twoHoursMs = 2 * 60 * 60 * 1000;
    //     const isTooClose = msUntilAppt < twoHoursMs;

    //     // 4. Combined Decision
    //     const canCancel = isWithin24h && !isTooClose;

    //     // 5. Countdown for UI
    //     const msLeft = totalAllowedMs - msPassed;
    //     const hoursLeft = Math.max(0, Math.floor(msLeft / (1000 * 60 * 60)));
    //     const minsLeft = Math.max(0, Math.floor((msLeft % (1000 * 60 * 60)) / (1000 * 60)));

    //     return {
    //         canCancel: canCancel,
    //         timeLeft: msLeft > 0 ? `${hoursLeft}h ${minsLeft}m` : "Expired",
    //         isTooClose: isTooClose // You can use this to show a specific tooltip!
    //     };
    // }, [appt.CreatedAt, appt.Date, appt.Time, status]);



    const cancelInfo = useMemo(() => {
        const currentStatus = status?.toLowerCase();

        // Guard: If not scheduled or no creation date, can't cancel
        if (currentStatus !== 'scheduled' || !appt.CreatedAt) {
            return { canCancel: false };
        }

        const now = new Date();
        const bookingTime = new Date(appt.CreatedAt);

        // 1. 24h Grace Period Logic
        const msPassedSinceBooking = now.getTime() - bookingTime.getTime();
        const isWithin24h = msPassedSinceBooking <= 24 * 60 * 60 * 1000;

        // 2. 2h Notice Logic (using T format for ISO safety)
        const cleanDate = appt.Date.split('T')[0];
        const apptFullDateTime = new Date(`${cleanDate}T${appt.Time}`);
        const msUntilAppt = apptFullDateTime.getTime() - now.getTime();
        const isTooClose = msUntilAppt < 2 * 60 * 60 * 1000;

        // Final Boolean: Must be within 24h of booking AND more than 2h before appointment
        return {
            canCancel: isWithin24h && !isTooClose
        };
    }, [appt.CreatedAt, appt.Date, appt.Time, status]);

    //cancel logic for 2 hrs before
    // const cancelInfo = useMemo(() => {
    //     // 1. Must be 'Scheduled'
    //     if (status?.toLowerCase() !== 'scheduled') {
    //         return { canCancel: false, message: "" };
    //     }

    //     const now = new Date();
    //     // 2. Construct Appointment Date/Time
    //     const cleanDate = appt.Date.split('T')[0];
    //     const apptFullDateTime = new Date(`${cleanDate}T${appt.Time}`);

    //     const msUntilAppt = apptFullDateTime.getTime() - now.getTime();
    //     const twoHoursMs = 2 * 60 * 60 * 1000;

    //     // 3. The Decision
    //     const canCancel = msUntilAppt >= twoHoursMs;

    //     return {
    //         canCancel: canCancel,
    //         message: canCancel ? "" : "Too close to appointment time"
    //     };
    // }, [appt.Date, appt.Time, status]);

    const { daysRemaining, isToday } = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const apptDate = new Date(appt.Date);
        apptDate.setHours(0, 0, 0, 0);
        const diffTime = apptDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return { daysRemaining: diffDays, isToday: diffDays === 0 };
    }, [appt.Date]);

    const config = {
        Scheduled: { color: "text-emerald-500", bg: "bg-emerald-50", border: "border-l-emerald-400", label: "Upcoming" },
        Completed: { color: "text-blue-500", bg: "bg-blue-50", border: "border-l-blue-400", label: "Completed" },
        Cancelled: { color: "text-rose-500", bg: "bg-rose-50", border: "border-l-rose-400", label: "Cancelled" }
    };
    const style = config[status] || config.Scheduled;
    const hasPrescription = appt.Medicines?.length > 0 && appt.Medicines[0].PrescriptionID !== null;

    return (
        <div className={`group relative bg-white rounded-[2.5rem] p-6 md:p-6 border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] transition-all duration-500 hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.08)] hover:-translate-y-1 border-l-[10px] ${style.border}`}>

            {/* TRASH ICON */}
            {status === 'Cancelled' && (
                <button
                    onClick={() => onDeleteRecord(appt.AppointmentID)}
                    className="absolute top-6 right-6 p-2 text-slate-700 hover:text-rose-600 rounded-xl"
                >
                    <MdDeleteOutline size={22} />
                </button>
            )}

            <div className="flex flex-col xl:flex-row items-start gap-8">
                {/* 1. Doctor Profile Image */}
                <div className="relative shrink-0">
                    <Link to={`/doctor/${appt.DoctorID}`}>
                        <img
                            src={appt.DoctorPhoto}
                            className="w-24 h-24 rounded-[2.2rem] object-cover shadow-inner border border-slate-50 transition-transform duration-500 group-hover:scale-105"
                            alt="Doctor"
                        />
                    </Link>
                    <div className={`absolute -top-3 -right-3 px-3 py-1 rounded-xl text-[8px] font-black uppercase tracking-widest shadow-sm border border-white/50 backdrop-blur-md flex items-center gap-1.5 ${style.bg} ${style.color}`}>
                        {status === 'Scheduled' && (
                            <span className="relative flex h-2 w-2">
                                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isToday ? 'bg-rose-400' : 'bg-emerald-400'} opacity-75`}></span>
                                <span className={`relative inline-flex rounded-full h-2 w-2 ${isToday ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                            </span>
                        )}
                        {isToday && status === 'Scheduled' ? "Today" : style.label}
                    </div>
                </div>

                {/* 2. Main Content Area */}
                <div className="flex-1 min-w-0 space-y-4">
                    <div className="space-y-2">
                        <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200/50">
                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">
                                {appt.Title || "General Consultation"}
                            </span>
                        </div>

                        <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-none pb-1">Dr. {appt.DoctorName}</h3>

                        <div className="flex items-center gap-4">
                            <p className="text-[11px] font-black text-emerald-500 uppercase tracking-[0.2em] opacity-80">{appt.Specialization}</p>

                            {/* Countdown Badge */}
                            {status === 'Scheduled' && daysRemaining > 1 && (
                                <span className="text-[9px] bg-slate-100 px-2 py-0.5 rounded-md font-bold text-slate-500">
                                    In {daysRemaining} days
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-y-4 gap-x-10 pt-4 border-t border-slate-50">
                        <Detail icon={<MdEvent className="text-slate-400" />} label="Date" value={new Date(appt.Date).toLocaleDateString()} />
                        <Detail icon={<MdAccessTime className="text-slate-400" />} label="Time Slot" value={appt.StartTime.substring(0, 5)} />
                        <Detail icon={<MdLocationOn className="text-slate-400" />} label="Location" value={appt.DoctorLocation} />
                        <Detail
                            icon={
                                <MdPayments className={
                                    appt.paymentstatus === 'Paid' ? 'text-emerald-400' :
                                        appt.paymentstatus === 'Failed' ? 'text-rose-400' :
                                            'text-amber-400'
                                } />
                            }
                            label="Payment"
                            value={
                                <div className="flex flex-col leading-tight">
                                    {/* 1. Main Value: Show the $$$ if it exists */}
                                    <span className="font-bold text-slate-900">
                                        {appt.Amount ? `$${appt.Amount}` : "Pending"}
                                    </span>

                                    {/* 2. Sub-label: Show the status text (Paid, Failed, etc.) */}
                                    <span className="text-[11px] uppercase tracking-widest opacity-70">
                                        {appt.paymentstatus || "Unpaid"}
                                    </span>
                                </div>
                            }
                            valueClass={
                                /* 3. Logic: All colors now follow the paymentstatus */
                                appt.paymentstatus === 'Paid' ? 'text-emerald-500' :
                                    appt.paymentstatus === 'Failed' ? 'text-rose-500' :
                                        'text-amber-500'
                            }
                        />
                    </div>
                </div>

                {/* 3. Action Section */}
                <div className="shrink-0 w-full xl:w-auto self-center pt-4 xl:pt-0">
                    {status === 'Completed' ? (
                        hasPrescription ? (
                            <button onClick={onOpenPrescription} className="w-full xl:w-auto flex items-center justify-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-emerald-500 hover:shadow-lg">
                                Prescription <MdChevronRight size={18} />
                            </button>
                        ) : (
                            <div className="text-[9px] font-black text-amber-500 bg-amber-50 px-6 py-4 rounded-2xl border border-amber-100 uppercase tracking-widest text-center">
                                Processing Records
                            </div>
                        )
                    ) : status === 'Cancelled' ? (
                        /* 1. If it is already cancelled, show this simple badge */
                        <div className="w-full xl:w-auto px-8 py-4 text-rose-400 bg-rose-50 text-[10px] font-black uppercase tracking-widest rounded-2xl border border-rose-100 text-center">
                            Cancelled
                        </div>
                    ) : (
                        /* Unified Cancel Button */
                        <button
                            onClick={onCancel}
                            disabled={!cancelInfo.canCancel}
                            className={`w-full xl:w-auto px-8 py-4 text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all border text-center
                                ${cancelInfo.canCancel
                                    ? "text-rose-500 border-rose-200 hover:bg-rose-500 hover:text-white cursor-pointer"
                                    : "text-rose-300 border-rose-100 bg-rose-50/30 cursor-not-allowed opacity-50"
                                }`}
                        >
                            {cancelInfo.canCancel ? "Cancel Appointment" : "Cancellation Expired"}
                        </button>
                    )}
                </div>
            </div>

            {/* Today's 15-min Reminder */}
            {isToday && status === 'Scheduled' && (
                <div className="mt-8 flex items-center gap-4 bg-rose-50/30 border border-rose-100/50 px-4 py-3 rounded-[1.5rem]">
                    <div className="flex-shrink-0 w-8 h-8 bg-white rounded-xl flex items-center justify-center text-rose-500 shadow-sm border border-rose-50">
                        <MdAccessTime size={16} />
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                        Please arrive 15 minutes before your scheduled slot.
                    </p>
                </div>
            )}

            {/* Final Diagnosis */}
            {status === 'Completed' && appt.FinalDiagnosis && (
                <div className="mt-7 flex items-center gap-4 bg-slate-50 border border-slate-100 px-4 py-3 rounded-[1.5rem]">
                    <div className="flex-shrink-0 w-8 h-8 bg-white rounded-xl flex items-center justify-center text-emerald-400 shadow-sm">
                        <MdCheckCircle size={16} />
                    </div>
                    <p className="text-xs font-bold text-slate-600">
                        <span className="text-[9px] font-black text-slate-400 uppercase mr-2">Diagnosis:</span>
                        {appt.FinalDiagnosis}
                    </p>
                </div>
            )}

            {/* Clinical Notes */}
            {appt.Notes && (
                <div className="mt-3 flex items-start gap-4 bg-amber-50/40 border border-amber-100/50 px-4 py-3 rounded-[1.8rem]">
                    <div className="text-amber-500 mt-0.5 shrink-0"><MdDescription size={18} /></div>
                    <div>
                        <p className="text-[9px] font-black text-amber-600/60 uppercase tracking-widest mb-1">Your Clinical Note</p>
                        <p className="text-xs font-medium text-slate-600 leading-relaxed ">"{appt.Notes}"</p>
                    </div>
                </div>
            )}

            {/* Footer with Real Booking Date from CreatedAt */}
            <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                <div className="flex items-center gap-2 text-slate-400">
                    <MdCalendarToday size={12} className="opacity-50" />
                    <span className="text-[9px] font-bold uppercase tracking-widest">
                        Booked on: {appt.CreatedAt ?
                            new Date(appt.CreatedAt).toLocaleString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false
                            }) : "Recently"} </span>
                </div>
            </div>
        </div>
    );
};







// Simplified Detail component for the info-bar
const Detail = ({ icon, label, value, valueClass = "text-slate-700" }) => (
    <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100/50">
            {icon}
        </div>
        <div className="flex flex-col">
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter leading-none mb-1">{label}</span>
            <span className={`text-xs font-bold leading-none ${valueClass}`}>{value}</span>
        </div>
    </div>
);



const PrescriptionModal = ({ isOpen, onClose, appt }) => {
    // 1. Logic & Hooks
    const { profile } = usePatient();

    if (!isOpen || !appt) return null;

    // Data Mapping
    const patientFirstName = profile?.FirstName || appt.FirstName || appt.PatientName?.split(' ')[0] || "Patient";
    const patientLastName = profile?.LastName || appt.LastName || appt.PatientName?.split(' ').slice(1).join(' ') || "";
    const patientGender = profile?.Gender || appt.Gender || "M/F";
    const patientAge = profile?.DateOfBirth
        ? new Date().getFullYear() - new Date(profile.DateOfBirth).getFullYear()
        : appt.DateOfBirth
            ? new Date().getFullYear() - new Date(appt.DateOfBirth).getFullYear()
            : "N/A";

    const handleDownloadPDF = () => {
        const element = document.getElementById('printable-prescription');
        const clone = element.cloneNode(true);

        const closeBtn = clone.querySelector('button[title="Close Modal"]');
        const actionBar = clone.querySelector('.action-bar');
        if (closeBtn) closeBtn.remove();
        if (actionBar) actionBar.remove();

        Object.assign(clone.style, {
            width: "210mm",
            height: "297mm",
            maxWidth: "none",
            margin: "0",
            padding: "15mm",
            borderRadius: "0",
            boxShadow: "none",
            border: "none",
            display: "flex",
            flexDirection: "column"
        });

        const opt = {
            margin: 0,
            filename: `Prescription_${patientFirstName}.pdf`,
            image: { type: 'jpeg', quality: 1.0 },
            html2canvas: {
                scale: 2,
                useCORS: true,
                logging: false,
                backgroundColor: "#FFFFFF",
                windowWidth: 794,
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true }
        };

        html2pdf().set(opt).from(clone).save();
    };

    return (
        <div className="fixed inset-0 !m-0 backdrop-blur-xl z-[9999] flex justify-center items-start overflow-y-auto p-4 md:p-10 bg-slate-900/40">
            <style dangerouslySetInnerHTML={{
                __html: `
                    @media screen {
                        .hide-on-screen { display: none !important; }
                    }
                    .bg-emerald-500 { background-color: #10b981 !important; -webkit-print-color-adjust: exact; }
                `
            }} />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                id="printable-prescription"
                className="bg-white w-full max-w-3xl rounded-[2.5rem] shadow-2xl flex flex-col relative border border-slate-100 my-auto overflow-hidden"
            >
                {/* --- HEADER --- */}
                <div className="p-6 md:p-8 border-b-2 border-slate-100 flex justify-between items-start">
                    <div className="flex gap-4">
                        <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                            <MdLocalHospital size={26} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black italic tracking-tighter text-slate-900 leading-none uppercase">CuraAi</h2>
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-emerald-500 mt-1">Clinical Prescription</p>
                            <p className="text-[9px] text-slate-400 font-bold mt-1 tracking-widest uppercase">Ref: #{appt.PrescriptionID || appt.AppointmentID}</p>
                        </div>
                    </div>

                    <div className="text-right flex flex-col items-end">
                        <button
                            onClick={onClose}
                            className="mb-4 p-2 bg-slate-100 hover:bg-rose-100 hover:text-rose-600 rounded-full transition-all"
                            title="Close Modal"
                        >
                            <MdClose size={20} />
                        </button>
                        <p className="text-xs font-black text-slate-800 uppercase tracking-widest">Date Issued</p>
                        <p className="text-sm font-bold text-slate-600">
                            {new Date(appt.Date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                    </div>
                </div>

                <div className="p-6 md:p-8 space-y-8 flex-grow">
                    {/* --- PATIENT INFO --- */}
                    <div className="flex justify-between items-end pb-6 border-b-2 border-slate-50">
                        <div className="space-y-1">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Patient Record</p>
                            <h3 className="text-3xl font-black text-slate-900 italic tracking-tighter">
                                {patientFirstName} <span className="text-emerald-600">{patientLastName}</span>
                            </h3>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <span className="block text-[10px] font-black text-slate-400 uppercase">Age</span>
                                <span className="text-lg font-bold text-slate-800">{patientAge}</span>
                            </div>
                            <div className="h-8 w-[1px] bg-slate-200 rotate-12" />
                            <div className="text-right">
                                <span className="block text-[10px] font-black text-slate-400 uppercase">Gender</span>
                                <span className="text-lg font-bold text-slate-800 uppercase">{patientGender}</span>
                            </div>
                        </div>
                    </div>

                    {/* --- DIAGNOSIS --- */}
                    <div>
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] mb-2">Clinical Diagnosis</p>
                        <h2 className="text-2xl font-black text-slate-900 italic tracking-tighter uppercase">
                            {appt.FinalDiagnosis || "General Medical Evaluation"}
                        </h2>
                    </div>

                    {/* --- MEDICINES --- */}
                    <div className="space-y-8">
                        {appt.Medicines?.map((med, i) => (
                            <div key={i} className="relative pl-6 border-l-4 border-emerald-500/10">
                                <div className="flex justify-between items-start mb-2">
                                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Prescription {i + 1}</p>
                                    <p className="text-[11px] font-bold text-slate-400">{med.StartDate} → {med.EndDate}</p>
                                </div>
                                <h3 className="text-2xl font-black text-slate-900 italic uppercase mb-2">{med.MedicineName}</h3>
                                <div className="flex gap-6 text-sm">
                                    <p><span className="font-black text-slate-400 uppercase text-[9px] mr-2">Dosage:</span>{med.Dosage}</p>
                                    <p><span className="font-black text-slate-400 uppercase text-[9px] mr-2">Freq:</span>{med.Frequency}</p>
                                </div>
                                {med.Notes && (
                                    <div className="mt-3 p-3 bg-slate-50 rounded-xl text-xs italic text-slate-600 border border-slate-100">
                                        " {med.Notes} "
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* --- FOOTER --- */}
                <div className="px-8 py-8 border-t border-slate-50 flex justify-between items-center bg-white">
                    <div className="flex items-center gap-3">
                        <MdQrCode2 size={40} className="text-slate-300" />
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">CuraAi Digital<br />ID Verified</span>
                    </div>
                    <div className="text-center">
                        <div className="font-serif italic text-xl border-b-2 border-slate-900 px-6 pb-1">Dr. {appt.DoctorName}</div>
                        <p className="text-[8px] font-black text-slate-900 uppercase mt-2">Authorized Signature</p>
                    </div>
                </div>

                {/* --- ACTION BAR --- */}
                <div className="action-bar p-5 bg-slate-900">
                    <button
                        onClick={handleDownloadPDF}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all shadow-lg active:scale-[0.98]"
                    >
                        Finalize & Save as PDF
                    </button>
                </div>
            </motion.div>
        </div>
    );
};
export default AppointmentHistory;