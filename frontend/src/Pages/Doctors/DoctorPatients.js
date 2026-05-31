import React, { useState, useMemo, useEffect } from 'react';
import { useProviders } from "../../Context/ProviderContext";
import { useAuth } from "../../Context/UserContext";
import { motion, AnimatePresence } from 'framer-motion';
import {
    MdSearch, MdToday, MdHistory, MdClose,
    MdLocalPharmacy, MdKeyboardArrowRight, MdCheckCircle,
    MdVisibility, MdCalendarMonth, MdKeyboardArrowDown,
    MdDescription, MdAccessTime, MdEditNote, MdBlock
} from 'react-icons/md';
import toast from 'react-hot-toast';
import axios from 'axios';
import { Link } from 'react-router-dom';

const DoctorPatients = () => {
    const { user } = useAuth();
    const { clinicData, fetchClinicOverview, completeSession } = useProviders();

    const [searchTerm, setSearchTerm] = useState("");
    const [expandedPatient, setExpandedPatient] = useState(null);
    const [selectedAppt, setSelectedAppt] = useState(null);

    const [localStatus, setLocalStatus] = useState("");
    const [localPayment, setLocalPayment] = useState("");
    const [finalDiagnosis, setFinalDiagnosis] = useState("");
    const [medicines, setMedicines] = useState([]);
    const [tempMed, setTempMed] = useState({
        MedicineName: '', Dosage: '', Frequency: '', StartDate: '', EndDate: '', Notes: ''
    });


    const [filterMonth, setFilterMonth] = useState("");

    const months = [
        { val: "01", name: "January" }, { val: "02", name: "February" },
        { val: "03", name: "March" }, { val: "04", name: "April" },
        { val: "05", name: "May" }, { val: "06", name: "June" },
        { val: "07", name: "July" }, { val: "08", name: "August" },
        { val: "09", name: "September" }, { val: "10", name: "October" },
        { val: "11", name: "November" }, { val: "12", name: "December" }
    ];

    const [filterYear, setFilterYear] = useState("");

    const availableYears = useMemo(() => {
        // Correctly reference the data structure from your file 
        const all = clinicData?.allAppointments || [];
        if (all.length === 0) return [];

        const years = all.map(appt => {
            const d = new Date(appt.Date);
            return !isNaN(d) ? d.getFullYear().toString() : null;
        }).filter(Boolean);

        return [...new Set(years)].sort((a, b) => b - a);
    }, [clinicData]);


    useEffect(() => {
        if (user?.UserID) fetchClinicOverview(user.UserID);
    }, [user?.UserID]);
    // Generate a list of years (e.g., from 2020 to 2030)

    useEffect(() => {
        if (selectedAppt) {
            // 1. Sync basic fields
            setLocalStatus(selectedAppt.Status || "Scheduled");
            setLocalPayment(selectedAppt.PaymentStatus || "Pending");
            setFinalDiagnosis(selectedAppt.FinalDiagnosis || "");

            // 2. Parse Medicines safely
            let incomingMeds = [];
            try {
                if (selectedAppt.Medicines) {
                    incomingMeds = typeof selectedAppt.Medicines === 'string'
                        ? JSON.parse(selectedAppt.Medicines)
                        : selectedAppt.Medicines;
                }
            } catch (e) {
                console.error("Error parsing medicines:", e);
                incomingMeds = [];
            }

            // 3. Update Medicines state ONLY if data is actually different
            // This prevents the "double-render" or "jumping" issues
            const validatedMeds = (Array.isArray(incomingMeds) ? incomingMeds : [])
                .filter(m => m && m.MedicineName && m.MedicineName.trim() !== "");

            setMedicines(prev => {
                if (JSON.stringify(prev) === JSON.stringify(validatedMeds)) return prev;
                return validatedMeds;
            });
        }
    }, [selectedAppt]);


    const { today, upcoming, historyGroups } = useMemo(() => {
        const all = clinicData?.allAppointments || [];
        const now = new Date();
        const todayStr = now.toLocaleDateString('en-CA');

        const filtered = all.filter(appt => {
            const matchesSearch = appt.PatientName?.toLowerCase().includes(searchTerm.toLowerCase());

            const apptDate = new Date(appt.Date);
            const apptYear = apptDate.getFullYear().toString();
            const apptMonth = String(apptDate.getMonth() + 1).padStart(2, '0');

            const matchesYear = filterYear ? apptYear === filterYear : true;
            const matchesMonth = filterMonth ? apptMonth === filterMonth : true;

            return matchesSearch && matchesYear && matchesMonth;
        });

        return {
            today: filtered.filter(a => {
                const aDate = new Date(a.Date).toLocaleDateString('en-CA');
                return aDate === todayStr && a.Status !== 'Completed' && a.Status !== 'Cancelled';
            }),
            upcoming: filtered.filter(a => {
                const aDate = new Date(a.Date).toLocaleDateString('en-CA');
                return a.Status === 'Scheduled';
                //aDate > todayStr
            }),
            historyGroups: filtered.filter(a => a.Status === 'Completed' || a.Status === 'Cancelled')
                .reduce((acc, appt) => {
                    if (!acc[appt.PatientName]) acc[appt.PatientName] = [];
                    acc[appt.PatientName].push(appt);
                    return acc;
                }, {})
        };
    }, [clinicData, searchTerm, filterMonth, filterYear]);

    const handleAddMedicine = () => {
        // 1. Validation (optional but recommended)
        if (!tempMed.MedicineName) return;

        // 2. Create the entry with the 'isNew' flag
        const newEntry = {
            ...tempMed,
            isNew: true  // This marks it as "Draft/Not yet in DB"
        };

        // 3. Update state
        setMedicines([...medicines, newEntry]);

        // 4. Clear the temporary input fields
        setTempMed({ MedicineName: '', Dosage: '', Frequency: '', Notes: '', StartDate: '', EndDate: '' });
    };

    const handleAutoUpdate = async (updatedFields, isManualSync = false) => {
        if (!selectedAppt) return;

        if (isManualSync && medicines.length === 0) {
            toast.error("Cannot sync: No medicines added to the prescription", {
                icon: '⚠️',
                style: { borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }
            });
            return;
        }

        // Filter medicines only if manual sync is triggered
        const medicinesToSend = isManualSync
            ? medicines.filter(m => m.isNew === true)
            : [];

        const payload = {
            // 1. Start with the current appointment data as a base
            AppointmentID: selectedAppt.AppointmentID,
            PatientID: selectedAppt.PatientID,
            DoctorID: user.UserID,
            PaymentID: selectedAppt.PaymentID,

            // 2. Use local state for these specifically
            Status: localStatus,
            PaymentStatus: localPayment,
            FinalDiagnosis: finalDiagnosis, // Use the live state from your textarea

            // 3. Layer the specific field being changed ON TOP
            ...updatedFields,

            // 4. Attach the medicines
            Medicines: medicinesToSend
        };

        try {
            const res = await axios.post('http://localhost:5000/provider/complete-session', payload);

            if (res.data.success) {

                const savedMeds = medicines.map(m => ({ ...m, isNew: false }));
                setMedicines(savedMeds);
                // Update the current selected appt so it doesn't revert
                setSelectedAppt(prev => ({
                    ...prev,
                    ...updatedFields, // This merges the new Status or PaymentStatus into the current view
                    Medicines: savedMeds
                }));

                // 2. LOGIC-SPECIFIC TOASTS:
                if (isManualSync) {
                    toast.success("Prescription synced successfully!", { icon: '💊' });
                }
                // If the updated field was 'Status'
                else if (updatedFields.Status) {
                    toast.success(`Appointment marked as ${updatedFields.Status}`, {
                        style: { background: '#10b981', color: '#fff' }
                    });
                }
                // If the updated field was 'PaymentStatus'
                else if (updatedFields.PaymentStatus) {
                    toast.success(`Payment status: ${updatedFields.PaymentStatus}`, {
                        icon: '💰'
                    });
                }
                // If the updated field was 'FinalDiagnosis' (triggered on blur)
                else if (updatedFields.hasOwnProperty('FinalDiagnosis')) {
                    toast.success("Diagnosis auto-saved", {
                        icon: '📝',
                        duration: 2000
                    });
                }

                if (isManualSync) toast.success("Record synced to database!");
                fetchClinicOverview(user.UserID);
            }
        } catch (err) {
            console.error("Update Error:", err);
            toast.error("Failed to update record");
        }
    };

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    };
    const todayStr = new Date().toISOString().split('T')[0];

    return (
        <div className="min-h-screen">
            <div className="mx-auto space-y-8">
                <header className="bg-white dark:bg-slate-900/60 backdrop-blur-xl p-8 rounded-[3rem] shadow-xl border border-white dark:border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black italic tracking-tighter uppercase">Clinical<span className="text-emerald-500">Flow</span></h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Management Portal</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 w-full lg:w-auto">
                        {/* Search */}
                        <div className="relative flex-grow md:flex-grow-0">
                            <MdSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500" size={18} />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="pl-11 pr-4 py-3.5 bg-slate-100 dark:bg-slate-800/50 rounded-2xl text-[11px] font-black outline-none w-full md:w-44 border-none focus:ring-2 ring-emerald-500/20 transition-all"
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* Year Selector */}
                        {/* Year Selector */}
                        <div className="relative flex-grow md:flex-grow-0">
                            <MdCalendarMonth className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" size={18} />
                            <select
                                value={filterYear}
                                onChange={(e) => setFilterYear(e.target.value)}
                                className="pl-11 pr-8 py-3.5 bg-slate-100 dark:bg-slate-800/50 rounded-2xl text-[11px] font-black outline-none w-full md:w-32 border-none focus:ring-2 ring-emerald-500/20 transition-all appearance-none"
                            >
                                <option value="">Year</option>
                                {availableYears.map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        </div>

                        {/* Month Selector */}
                        <div className="relative flex-grow md:flex-grow-0">
                            <MdToday className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" size={18} />
                            <select
                                value={filterMonth}
                                onChange={(e) => setFilterMonth(e.target.value)}
                                className="pl-11 pr-8 py-3.5 bg-slate-100 dark:bg-slate-800/50 rounded-2xl text-[11px] font-black outline-none w-full md:w-36 border-none focus:ring-2 ring-emerald-500/20 transition-all appearance-none"
                            >
                                <option value="">Month</option>
                                {months.map(m => <option key={m.val} value={m.val}>{m.name}</option>)}
                            </select>
                        </div>

                        {/* Reset Button */}
                        {(filterYear || filterMonth) && (
                            <button
                                onClick={() => { setFilterYear(""); setFilterMonth(""); }}
                                className="p-3.5 bg-rose-500/10 text-rose-500 rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-lg shadow-rose-500/10"
                            >
                                <MdClose size={18} />
                            </button>
                        )}
                    </div>
                </header>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <QueueCard title="Today's Appointments" icon={<MdToday />} data={today} color="emerald" onSelect={setSelectedAppt} formatDate={formatDate} />
                    <QueueCard title="Upcoming Schedule" icon={<MdCalendarMonth />} data={upcoming} color="blue" onSelect={setSelectedAppt} formatDate={formatDate} />
                </div>

                <section className="space-y-6">
                    <div className="flex items-center gap-3 px-6">
                        <MdHistory className="text-emerald-500" size={24} />
                        <h2 className="text-xs font-black uppercase tracking-[0.4em] text-slate-400">Patient Archive</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                        {Object.keys(historyGroups).map(name => {
                            // Get the first appointment to extract shared patient details like ID and Photo
                            const firstAppt = historyGroups[name][0];
                            return (
                                <div key={name} className="bg-white dark:bg-slate-900/40 rounded-[2.5rem] border dark:border-slate-800/50 overflow-hidden">
                                    <div className="flex items-center hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all">
                                        {/* AVATAR LINK SECTION */}
                                        <div className="pl-8 py-3 ">
                                            <Link
                                                to={`/patient/${firstAppt.PatientID}`}
                                                className="relative group/avatar inline-block"
                                            >
                                                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-xl font-black overflow-hidden border-2 border-transparent group-hover/avatar:border-emerald-500 transition-all shadow-sm">
                                                    {firstAppt.ProfilePhoto ? (
                                                        <img
                                                            src={`http://localhost:5000${firstAppt.ProfilePhoto}`}
                                                            alt="profile"
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=10b981&color=fff`;
                                                            }}
                                                        />
                                                    ) : (
                                                        <span className="group-hover/avatar:scale-110 transition-transform">
                                                            {name.charAt(0)}
                                                        </span>
                                                    )}
                                                </div>


                                            </Link>
                                        </div>

                                        {/* ACCORDION BUTTON SECTION */}
                                        <button
                                            onClick={() => setExpandedPatient(expandedPatient === name ? null : name)}
                                            className="flex-grow p-8 pl-5 flex justify-between items-center text-left"
                                        >
                                            <div className="text-left">
                                                <h3 className="text-lg font-black uppercase tracking-tight">{name}</h3>
                                                <p className="text-[10px] font-black text-emerald-500 uppercase">{historyGroups[name].length} Previous Sessions</p>
                                            </div>
                                            {expandedPatient === name ? <MdKeyboardArrowDown size={28} /> : <MdKeyboardArrowRight size={28} />}
                                        </button>
                                    </div>

                                    <AnimatePresence>
                                        {expandedPatient === name && (
                                            <motion.div
                                                // This handles the smooth "slide down" effect
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{
                                                    height: 'auto',
                                                    opacity: 1,
                                                    transition: {
                                                        height: { type: "spring", stiffness: 300, damping: 30 },
                                                        opacity: { duration: 0.2, delay: 0.1 }
                                                    }
                                                }}
                                                exit={{
                                                    height: 0,
                                                    opacity: 0,
                                                    transition: { height: { duration: 0.3 }, opacity: { duration: 0.2 } }
                                                }}
                                                className="px-8 pb-8 space-y-3 pt-2 overflow-hidden" // overflow-hidden is key for height animations
                                            >
                                                <div className="pt-2 border-t dark:border-slate-800/50 mb-4" /> {/* Subtle separator */}

                                                {historyGroups[name].map((appt, index) => (
                                                    <motion.div
                                                        key={appt.AppointmentID}
                                                        // Staggered entrance for each appointment card
                                                        initial={{ x: -10, opacity: 0 }}
                                                        animate={{ x: 0, opacity: 1 }}
                                                        transition={{ delay: index * 0.05 }}

                                                        onClick={() => setSelectedAppt(appt)}
                                                        className={`p-5 rounded-3xl cursor-pointer transition-all flex justify-between items-center group border shadow-sm hover:shadow-md ${appt.Status === 'Cancelled'
                                                            ? 'bg-rose-50 border-rose-100 dark:bg-rose-500/5 dark:border-rose-500/20'
                                                            : 'bg-slate-50 dark:bg-slate-800/40 border-transparent hover:border-emerald-500/20 hover:bg-white dark:hover:bg-slate-800'
                                                            }`}
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <div className={`size-2 rounded-full ${appt.Status === 'Cancelled' ? 'bg-rose-400' : 'bg-emerald-400'} shadow-[0_0_8px_rgba(16,185,129,0.5)]`} />
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{formatDate(appt.Date)} • {appt.StartTime}</p>
                                                                </div>
                                                                <p className={`font-bold text-sm tracking-tight ${appt.Status === 'Cancelled' ? 'text-rose-700 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'}`}>
                                                                    {appt.FinalDiagnosis || (appt.Status === 'Cancelled' ? 'Session was cancelled' : 'No diagnosis logged')}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="p-2 rounded-xl bg-white dark:bg-slate-900 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                                                            <MdVisibility className={appt.Status === 'Cancelled' ? 'text-rose-400' : 'text-emerald-500'} size={18} />
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>


                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            <AnimatePresence>
                {selectedAppt && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
                        <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 w-full max-w-6xl max-h-[90vh] rounded-[3.5rem] flex flex-col md:flex-row overflow-hidden border dark:border-slate-800 shadow-2xl">

                            <div className={`md:w-80 p-10 flex flex-col border-r dark:border-slate-800 ${localStatus === 'Cancelled' ? 'bg-rose-50/50 dark:bg-rose-900/10' : 'bg-slate-50 dark:bg-slate-800/50'}`}>
                                <div className="text-center mb-8">
                                    <Link

                                        className="relative group/avatar inline-block mb-4"
                                    >
                                        <img
                                            src={
                                                selectedAppt.ProfilePhoto
                                                    ? `http://localhost:5000${selectedAppt.ProfilePhoto}`
                                                    : `https://ui-avatars.com/api/?name=${selectedAppt.PatientName || 'Patient'}`
                                            }
                                            className={`w-20 h-20 rounded-[2rem] mx-auto flex items-center justify-center text-white text-3xl font-black shadow-lg object-cover border-2 border-white dark:border-slate-800 transition-transform group-hover/avatar:scale-105 ${localStatus === 'Cancelled' ? 'ring-4 ring-rose-500/20' : 'ring-4 ring-emerald-500/20'}`}
                                            alt="patient"
                                            onError={(e) => {
                                                e.target.src = `https://ui-avatars.com/api/?name=${selectedAppt.PatientName || 'Patient'}&background=0D9488&color=fff`;
                                            }}
                                        />


                                    </Link>
                                    <h2 className="text-xl font-black uppercase tracking-tighter leading-tight">{selectedAppt.PatientName}</h2>
                                    <div className="mt-3 flex flex-col items-center gap-1">
                                        <div className="flex items-center gap-1.5 text-slate-400 font-black text-[9px] uppercase">
                                            <MdCalendarMonth size={12} /> {formatDate(selectedAppt.Date)}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-slate-400 font-black text-[9px] uppercase">
                                            <MdAccessTime size={12} /> {selectedAppt.StartTime}
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6 flex-grow">
                                    <div className="space-y-2">
                                        <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Status</label>
                                        <select
                                            value={localStatus}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setLocalStatus(val);
                                                handleAutoUpdate({ Status: val }, false); // Auto-update Status only
                                            }}
                                            className={`w-full p-4 rounded-xl text-[10px] font-bold border-none outline-none ring-1 transition-all ${localStatus === 'Cancelled' ? 'bg-rose-100 text-rose-700 ring-rose-200' : 'bg-white dark:bg-slate-900 ring-slate-200 dark:ring-slate-700'}`}
                                        >
                                            <option value="Scheduled">Scheduled</option>
                                            <option value="Completed">Completed</option>
                                            <option value="Cancelled">Cancelled</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[8px] font-black uppercase text-slate-400 ml-1">Payment</label>
                                        <select
                                            value={localPayment}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setLocalPayment(val);
                                                handleAutoUpdate({ PaymentStatus: val }, false); // Auto-update Payment only
                                            }}
                                            className="w-full p-4 bg-white dark:bg-slate-900 rounded-xl text-[10px] font-bold border-none outline-none ring-1 ring-slate-200 dark:ring-slate-700"
                                        >
                                            <option value="Pending">Pending</option>
                                            <option value="Paid">Paid</option>
                                        </select>
                                    </div>
                                </div>

                                <button onClick={() => setSelectedAppt(null)} className="mt-6 w-full py-5 rounded-2xl bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-rose-500 transition-all shadow-lg">Close Portal</button>
                            </div>

                            <div className="flex-grow overflow-y-auto p-12 space-y-10 bg-white dark:bg-slate-900">
                                {localStatus === 'Completed' ? (
                                    <>
                                        <section>
                                            <div className="flex items-center gap-2 mb-4">
                                                <MdEditNote className="text-emerald-500" size={24} />
                                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Diagnosis Findings</h3>
                                            </div>
                                            <textarea
                                                value={finalDiagnosis}
                                                onChange={(e) => setFinalDiagnosis(e.target.value)}
                                                className="w-full p-6 rounded-3xl bg-slate-50 dark:bg-slate-800 border-none min-h-[100px] text-sm font-bold focus:ring-2 ring-emerald-500/20 outline-none"
                                                placeholder="Enter clinical observations..."
                                            />
                                        </section>

                                        <section>
                                            <div className="flex items-center gap-2 mb-6">
                                                <MdLocalPharmacy className="text-emerald-500" size={24} />
                                                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Prescription Builder</h3>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 mb-6 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-[2.5rem]">
                                                <input type="text" placeholder="Medicine Name" required className="col-span-2 p-4 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold border-none outline-none" value={tempMed.MedicineName} onChange={e => setTempMed({ ...tempMed, MedicineName: e.target.value })} />
                                                <input type="text" placeholder="Dosage/perday" required className="p-4 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold border-none outline-none" value={tempMed.Dosage} onChange={e => setTempMed({ ...tempMed, Dosage: e.target.value })} />
                                                <input type="text" placeholder="Frequency" required className="p-4 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold border-none outline-none" value={tempMed.Frequency} onChange={e => setTempMed({ ...tempMed, Frequency: e.target.value })} />
                                                <input
                                                    type="date"
                                                    placeholder="Start Date"
                                                    className="p-4 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold border-none outline-none"
                                                    value={tempMed.StartDate || ""}
                                                    min={todayStr} // 🛑 Prevents past dates
                                                    onChange={e => {
                                                        const newStartDate = e.target.value;

                                                        // Safety Logic: If the new start date is after the existing end date, clear the end date
                                                        const updateObj = { ...tempMed, StartDate: newStartDate };
                                                        if (tempMed.EndDate && newStartDate > tempMed.EndDate) {
                                                            updateObj.EndDate = "";
                                                        }

                                                        setTempMed(updateObj);
                                                    }}
                                                />
                                                <input
                                                    type="date"
                                                    placeholder="End Date"
                                                    className="p-4 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold border-none outline-none"
                                                    value={tempMed.EndDate || ""}
                                                    min={tempMed.StartDate || todayStr} // 🛑 Prevents dates before the selected Start Date (defaults to today if no start date is set yet)
                                                    disabled={!tempMed.StartDate} // Extra Logic: Keep disabled until they pick a start date
                                                    onChange={e => setTempMed({ ...tempMed, EndDate: e.target.value })}
                                                />

                                                <textarea placeholder="Special Instructions/Notes" className="col-span-2 p-4 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold border-none outline-none min-h-[60px]" value={tempMed.Notes} onChange={e => setTempMed({ ...tempMed, Notes: e.target.value })} />

                                                <div className="col-span-2 flex justify-center mt-2">
                                                    <button
                                                        onClick={handleAddMedicine}
                                                        className="px-10 py-3 bg-emerald-500 text-slate-900 rounded-full font-black text-[10px] uppercase shadow-lg hover:shadow-emerald-500/30 active:scale-95 transition-all"
                                                    >
                                                        Add Medicine
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="grid gap-3">
                                                {medicines.map((m, i) => (
                                                    <div key={i} className="flex justify-between items-start p-6 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border dark:border-slate-800">
                                                        <div className="space-y-1">
                                                            <p className="font-black text-sm text-emerald-500 uppercase italic">{m.MedicineName}</p>
                                                            <p className="text-[10px] font-bold text-slate-500 uppercase">{m.Dosage} • {m.Frequency}</p>
                                                            {(m.StartDate || m.EndDate) && (
                                                                <p className="text-[9px] font-bold text-slate-400 uppercase">Duration: {m.StartDate || '?'} to {m.EndDate || '?'}</p>
                                                            )}
                                                            {m.Notes && <p className="text-[10px] italic text-slate-400 mt-2 bg-white dark:bg-slate-900/50 p-2 rounded-lg border dark:border-slate-800">"{m.Notes}"</p>}
                                                        </div>
                                                        <MdClose className="text-rose-500 cursor-pointer p-1 bg-rose-50 dark:bg-rose-500/10 rounded-full" size={20} onClick={() => setMedicines(medicines.filter((_, idx) => idx !== i))} />
                                                    </div>
                                                ))}
                                            </div>
                                        </section>

                                        <button
                                            onClick={() => {
                                                if (!finalDiagnosis.trim()) {
                                                    toast.error("Please enter a diagnosis before syncing.");
                                                    return;
                                                }
                                                // This triggers the manual sync which sends ONLY 'isNew: true' medicines
                                                handleAutoUpdate({}, true);
                                            }}
                                            className="px-10 mx-auto block py-4 bg-emerald-500 text-slate-900 rounded-[3rem] font-black text-xl uppercase italic tracking-widest shadow-2xl shadow-emerald-500/40 hover:scale-[1.01] transition-all"
                                        >
                                            Save Prescription
                                        </button>
                                    </>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                                        {localStatus === 'Cancelled' ? (
                                            <>
                                                <div className="p-6 bg-rose-100 dark:bg-rose-500/10 rounded-full text-rose-500">
                                                    <MdBlock size={60} />
                                                </div>
                                                <h3 className="text-lg font-black uppercase text-rose-500">Session Cancelled</h3>
                                                <p className="text-xs font-medium max-w-xs text-slate-400">This appointment has been marked as cancelled. No medical records can be edited.</p>
                                            </>
                                        ) : (
                                            <>
                                                <div className="opacity-40 flex flex-col items-center">
                                                    <MdDescription size={60} />
                                                    <h3 className="text-lg font-black uppercase mt-4">Medical Entry Locked</h3>
                                                    <p className="text-xs font-medium max-w-xs mt-2">Set status to <span className="text-emerald-500 font-bold">Completed</span> to edit clinical data.</p>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const QueueCard = ({ title, icon, data, color, onSelect, formatDate }) => {
    const accentBg = color === 'emerald' ? 'bg-emerald-500' : 'bg-blue-500';
    return (
        <div className="bg-white dark:bg-slate-900/60 p-8 rounded-[3rem] shadow-lg border dark:border-slate-800">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-2xl text-white ${accentBg}`}>{icon}</div>
                    <h2 className="text-xs font-black uppercase tracking-widest">{title}</h2>
                </div>
                <span className="text-[10px] font-black px-4 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full">{data.length}</span>
            </div>
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                {data.length === 0 ? (
                    <p className="text-center py-10 text-[10px] font-bold text-slate-400 uppercase tracking-widest">No appointments found</p>
                ) : (
                    data.map(appt => (
                        <div
                            key={appt.AppointmentID}
                            onClick={() => onSelect(appt)}
                            className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-[2rem] cursor-pointer flex justify-between items-center transition-all group border-2 border-transparent hover:border-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/5"
                        >
                            <div className="flex items-center gap-4">
                                {/* Patient Profile Image / Initial Fallback */}
                                <Link
                                    to={`/patient/${appt.PatientID}`}
                                    className="relative group/avatar inline-block"
                                >
                                    <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center overflow-hidden shadow-sm border-2 border-white dark:border-slate-700 group-hover/avatar:border-emerald-500 transition-all">
                                        {appt.ProfilePhoto ? (
                                            <img
                                                src={`http://localhost:5000${appt.ProfilePhoto}`}
                                                alt="profile"
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(appt.PatientName)}&background=random`;
                                                }}
                                            />
                                        ) : (
                                            <span className="font-black text-lg text-slate-400 group-hover/avatar:text-emerald-500 transition-all">
                                                {appt.PatientName?.charAt(0)}
                                            </span>
                                        )}
                                    </div>


                                </Link>

                                <div>
                                    {/* Patient Name */}
                                    <h4 className="font-black text-sm uppercase leading-none mb-1 group-hover:text-emerald-500 transition-colors">
                                        {appt.PatientName}
                                    </h4>

                                    {/* Appointment Title */}
                                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tight mb-1">
                                        {appt.Title || "General Consultation"}
                                    </p>

                                    {/* Date and Time */}
                                    <p className="text-[9px] font-black text-emerald-500 uppercase flex items-center gap-1">
                                        <MdCalendarMonth size={10} />
                                        {formatDate(appt.Date)} • {appt.StartTime}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                {/* Status Indicator (Optional but looks great) */}
                                <span className={`text-[8px] font-black px-2 py-1 rounded-lg uppercase tracking-widest ${appt.Status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                                    }`}>
                                    {appt.Status}
                                </span>
                                <MdKeyboardArrowRight size={24} className="text-slate-200 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default DoctorPatients;