import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProviders } from "../../Context/ProviderContext";
import { useAuth } from "../../Context/UserContext";
import axios from 'axios';
import toast from 'react-hot-toast';
import { MdPerson, MdSchedule, MdVerified, MdPayments } from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';
import { MdLocationOn, MdStar, MdEventNote, MdArrowForward, MdInfo, MdShield, MdEventAvailable, MdHistory, MdCalendarToday, MdPictureAsPdf, MdDirections, MdArrowBack } from 'react-icons/md';
import { Link } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';
import html2pdf from 'html2pdf.js';


const BookingPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { fetchDoctorDetails, selectedDoctor, loading, unavailability, fetchDoctorSchedule,scheduleData } = useProviders();
    const { user } = useAuth();

    // Start at Step 2 (Choosing Time) based on your request
    const [step, setStep] = useState(2);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [formData, setFormData] = useState({ title: '', notes: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isBooking, setIsBooking] = useState(false);
    // Month names for display
    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    // State for calendar navigation
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth()); // start at current month
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear()); // start at current year

    // State for selected day and slot
    const [selectedDay, setSelectedDay] = useState(null);

    useEffect(() => {
        if (id) fetchDoctorDetails(id);
    }, [id, fetchDoctorDetails]);

    useEffect(() => {
        if (id) {
            fetchDoctorDetails(id);
            fetchDoctorSchedule(id); // <--- Add this line
        }
    }, [id]);
    // Timeline Width Calculation
    const getLineWidth = () => {
        switch (step) {
            case 1: return '0%';
            case 2: return '33.33%';
            case 3: return '66.66%';
            case 4: return '100%';
            default: return '0%';
        }
    };

    const handleFinalSubmit = async () => {
        // 1. Basic Validations
        if (!user) return toast.error("You must be logged in to book.");
        if (!formData.title.trim()) return toast.error("Please provide a title for the visit");
        if (!selectedSlot) return toast.error("Please select a time slot first.");

        // 2. Prepare the date for MySQL (YYYY-MM-DD)
        const selectedDate = new Date(currentYear, currentMonth, selectedDay, 12, 0, 0);
        const formattedDate = selectedDate.toISOString().split('T')[0];

        // 3. Update the state with the exact details needed for the DB
        setFormData(prev => ({
            ...prev,
            date: formattedDate,
            // doctorId, userId, etc., are usually already available, 
            // but we ensure they are ready for the next step.
        }));

        // 4. Proceed to Payment Step
        setStep(4);
    };

    const processPayment = async () => {


        setIsSubmitting(true);
        const totalAmount = (Number(selectedDoctor.fee) + 5).toFixed(2);
        const selectedMethod = formData.method; // 'Card' or 'Cash'

        // We use the data stored in formData + selectedSlot
        const bookingPayload = {
            userId: user.UserID,
            doctorId: selectedDoctor.id,
            title: formData.title,
            date: formData.date, // This was set in handleFinalSubmit
            startTime: selectedSlot.startTime,
            endTime: selectedSlot.endTime,
            notes: formData.notes,
            amount: totalAmount,
            method: selectedMethod
        };

        try {
            // CALL YOUR BACKEND API
            const response = await axios.post('http://localhost:5000/appointments/book', bookingPayload);

            if (response.data.success) {
                // ONLY AFTER SUCCESSFUL DB INSERTION:
                setIsBooking(`CURA-${response.data.appointmentId}`);
                setStep(5); // Move to Summary
                toast.success("Payment Successful & Appointment Booked!");
            } else {
                toast.error(response.data.message || "Booking failed. Please try again.");
            }
        } catch (error) {
            console.error("Booking Error:", error);
            toast.error(error.response?.data?.message || "Payment processed, but database update failed. Please contact support.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const [bookedSlots, setBookedSlots] = useState([]);

    useEffect(() => {
        const getBookedTimes = async () => {
            // Use DoctorID or id depending on your object structure
            const docId = selectedDoctor?.DoctorID || selectedDoctor?.id;

            if (selectedDay && docId) {
                const formattedDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;

                try {
                    const response = await axios.get(`http://localhost:5000/appointments/booked/${docId}/${formattedDate}`);
                    setBookedSlots(response.data); // Stores the taken times
                } catch (error) {
                    console.error("Error fetching bookings:", error);
                    setBookedSlots([]);
                }
            }
        };
        getBookedTimes();
    }, [selectedDay, selectedDoctor, currentMonth, currentYear]);

    if (loading || !selectedDoctor) return <div className="p-40 text-center dark:text-white font-display">Initializing Secure Connection...</div>;

    return (
        <div className="min-h-screen dark:bg-[#102217] font-display transition-colors duration-300">

            <main className="max-w-full mx-auto w-full ">

                {step < 5 &&

                    <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 mb-6 print:hidden">
                        <Link to="/doctors" className="hover:text-[#34d399] transition-colors flex items-center gap-1">
                            Doctors
                        </Link>

                        <FaChevronRight className="text-[10px] opacity-50 hidden sm:inline" />

                        <Link
                            to="#"
                        >
                            {selectedDoctor?.name}
                        </Link>

                    </nav>
                }

                {/* TIMELINE SECTION - Only visible if step < 5 (Summary) */}
                {step < 5 && (



                    <div className="mb-10">
                        <div className="flex items-center justify-between mb-8">
                            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                                {step === 1 && "Select Doctor"}
                                {step === 2 && "Select Appointment Time"}
                                {step === 3 && "Confirming Details"}
                                {step === 4 && "Secure Payment"}
                            </h1>
                            <span className="px-3 py-1 bg-[#34d399]/20 text-[#34d399] text-xs font-bold rounded-full uppercase tracking-wider">
                                Step {step} of 4
                            </span>
                        </div>

                        <div className="relative flex items-center justify-between w-full mb-8 px-2">
                            {/* Background Gray Line (The empty track) */}
                            <div className="absolute left-0 top-[20px] w-full h-1 bg-slate-200 dark:bg-slate-800 z-10 rounded-full"></div>

                            {/* Animated Filling Green Line (The progress) */}
                            <div
                                className="absolute left-0 top-[20px] h-1 bg-[#34d399] z-10 transition-all duration-1000 ease-in-out shadow-[0_0_15px_#34d399] rounded-full"
                                style={{ width: getLineWidth() }}
                            ></div>

                            {/* Step 1: Doctor (Always completed if you are on step 1 or higher) */}
                            <div className="flex flex-col items-center gap-3">
                                <div className={`rounded-full flex items-center justify-center transition-all duration-500 z-20
                ${step >= 1 ? 'bg-[#34d399] text-slate-900 shadow-[0_0_15px_#34d399]' : 'bg-slate-200 text-slate-400'} 
                ${step === 1 ? 'size-12 ring-4 ring-white dark:ring-slate-900 scale-110' : 'size-10'}`}>
                                    <MdPerson size={step === 1 ? 24 : 20} />
                                </div>
                                <span className={`text-[11px] font-bold uppercase ${step >= 1 ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}>Doctor</span>
                            </div>

                            {/* Step 2: Time */}
                            <div className="flex flex-col items-center gap-3">
                                <div className={`rounded-full flex items-center justify-center transition-all duration-500 z-20
                ${step >= 2 ? 'bg-[#34d399] text-slate-900 shadow-[0_0_15px_#34d399]' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'} 
                ${step === 2 ? 'size-12 ring-4 ring-white dark:ring-slate-900 scale-110' : 'size-10'}`}>
                                    <MdSchedule size={step === 2 ? 24 : 20} />
                                </div>
                                <span className={`text-[11px] font-bold uppercase ${step >= 2 ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}>Time</span>
                            </div>

                            {/* Step 3: Confirmation */}
                            <div className="flex flex-col items-center gap-3">
                                <div className={`rounded-full flex items-center justify-center transition-all duration-500 z-20
                ${step >= 3 ? 'bg-[#34d399] text-slate-900 shadow-[0_0_15px_#34d399]' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'} 
                ${step === 3 ? 'size-12 ring-4 ring-white dark:ring-slate-900 scale-110' : 'size-10'}`}>
                                    <MdVerified size={step === 3 ? 24 : 20} />
                                </div>
                                <span className={`text-[11px] font-bold uppercase ${step >= 3 ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}>Confirmation</span>
                            </div>

                            {/* Step 4: Payment */}
                            <div className="flex flex-col items-center gap-3">
                                <div className={`rounded-full flex items-center justify-center transition-all duration-500 z-20
                ${step >= 4 ? 'bg-[#34d399] text-slate-900 shadow-[0_0_15px_#34d399]' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'} 
                ${step === 4 ? 'size-12 ring-4 ring-white dark:ring-slate-900 scale-110' : 'size-10'}`}>
                                    <MdPayments size={step === 4 ? 24 : 20} />
                                </div>
                                <span className={`text-[11px] font-bold uppercase ${step >= 4 ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}>Payment</span>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                    <div className={step === 4 ? "lg:col-span-12" : "lg:col-span-8"}>

                        {/* STEP 2: CALENDAR & SLOTS */}
                        {step === 2 && (
    <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 w-full min-h-[500px]">

            {/* LEFT: CALENDAR */}
            <div className="p-10 flex flex-col w-full h-full">
                <div className="flex justify-between items-center mb-8">
                    <button
                        onClick={() => {
                            setSelectedDay(null);
                            setSelectedSlot(null);
                            if (currentMonth === 0) {
                                setCurrentMonth(11); setCurrentYear(y => y - 1);
                            } else {
                                setCurrentMonth(m => m - 1);
                            }
                        }}
                        className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-[#34d399] hover:text-white transition-all shadow-sm"
                    >
                        ←
                    </button>

                    <h3 className="font-black text-2xl dark:text-white text-slate-900">
                        {monthNames[currentMonth]} {currentYear}
                    </h3>

                    <button
                        onClick={() => {
                            setSelectedDay(null);
                            setSelectedSlot(null);
                            if (currentMonth === 11) {
                                setCurrentMonth(0); setCurrentYear(y => y + 1);
                            } else {
                                setCurrentMonth(m => m + 1);
                            }
                        }}
                        className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-[#34d399] hover:text-white transition-all shadow-sm"
                    >
                        →
                    </button>
                </div>

                <div className="grid grid-cols-7 gap-2 mb-4">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
                        <div key={i} className="text-center text-xs font-black text-slate-400 uppercase tracking-widest">{d}</div>
                    ))}
                </div>

                <div className="relative overflow-hidden flex-grow">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${currentMonth}-${currentYear}`}
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.02 }}
                            transition={{ duration: 0.2 }}
                            className="grid grid-cols-7 gap-2"
                        >
                            {Array.from({ length: new Date(currentYear, currentMonth, 1).getDay() }).map((_, idx) => (
                                <div key={`empty-${idx}`} className="aspect-square"></div>
                            ))}

                            {Array.from({ length: new Date(currentYear, currentMonth + 1, 0).getDate() }, (_, i) => {
                                const day = i + 1;
                                const dateObj = new Date(currentYear, currentMonth, day, 12, 0, 0);
                                const dateString = dateObj.toISOString().split('T')[0]; // Format: YYYY-MM-DD
                                const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
                                
                                const isPast = dateObj < new Date().setHours(0, 0, 0, 0);
                                const isWeeklyAvailable = selectedDoctor.availability?.some(s => s.day.trim() === dayName);
                                
                                // NEW: Check if the entire day is blocked in unavailability
                                const isFullDayOff = scheduleData.offDays?.some(off => 
                                    off.DateOnly === dateString && (!off.StartTime || off.StartTime === "00:00:00")
                                );

                                const isAvailable = isWeeklyAvailable && !isFullDayOff;

                                return (
                                    <button
                                        key={day}
                                        disabled={!isAvailable || isPast}
                                        onClick={() => { setSelectedDay(day); setSelectedSlot(null); }}
                                        className={`aspect-square flex items-center justify-center rounded-2xl text-base font-black transition-all
                    ${isAvailable && !isPast
                                                ? 'border-2 border-green-400 text-slate-900 dark:text-white hover:bg-[#34d399]/10'
                                                : 'text-slate-300 dark:text-slate-700 opacity-30 cursor-not-allowed'}
                    ${selectedDay === day ? 'bg-[#34d399] !text-slate-900 border-[#34d399] shadow-xl shadow-[#34d399]/30 scale-95' : ''}
                `}
                                    >
                                        {day}
                                    </button>
                                );
                            })}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* RIGHT: SLOTS */}
            <div className="p-10 bg-slate-50/50 dark:bg-slate-800/20 flex flex-col w-full h-full">
                <div className="h-10 mb-8">
                    <h3 className="font-black dark:text-white text-xl">
                        {selectedDay ? `${monthNames[currentMonth]} ${selectedDay}, ${currentYear}` : "Pick a date"}
                    </h3>
                </div>

                <div className="flex-grow w-full">
                    {selectedDay ? (
                        <div className="space-y-8 max-h-[280px] overflow-y-auto pr-4 custom-scrollbar w-full">
                            {(() => {
                                const selectedDateObj = new Date(currentYear, currentMonth, selectedDay, 12, 0, 0);
                                const selectedDateString = selectedDateObj.toISOString().split('T')[0];
                                const selectedDayName = selectedDateObj.toLocaleDateString('en-US', { weekday: 'long' });
                                const slotsForDay = selectedDoctor.availability?.filter(slot => slot.day.trim() === selectedDayName) || [];

                                const morningSlots = slotsForDay.filter(slot => parseInt(slot.startTime.split(':')[0]) < 12);
                                const afternoonSlots = slotsForDay.filter(slot => parseInt(slot.startTime.split(':')[0]) >= 12);

                                const renderSlot = (slot, i) => {
                                    // 1. Check Appointment Booking
                                    const isActuallyBooked = bookedSlots.some(booked =>
                                        booked.StartTime.substring(0, 5) === slot.startTime.substring(0, 5)
                                    );

                                    // 2. Real-time Expired Logic
                                    const now = new Date();
                                    const isToday = 
                                        selectedDay === now.getDate() && 
                                        currentMonth === now.getMonth() && 
                                        currentYear === now.getFullYear();
                                    let isTimePassed = false;
                                    if (isToday) {
                                        const [slotHour, slotMinute] = slot.startTime.split(':').map(Number);
                                        const slotTime = new Date();
                                        slotTime.setHours(slotHour, slotMinute, 0, 0);
                                        isTimePassed = slotTime < now;
                                    }

                                    // 3. NEW: Check Unavailability (Off-time)
                                    const isSpecificTimeOff = scheduleData.offDays?.some(off => {
                                        if (off.DateOnly !== selectedDateString) return false;
                                        // If no times provided, the whole day is off (already handled in calendar, but safety check here)
                                        if (!off.StartTime) return true; 
                                        
                                        // Check if slot overlaps with unavailable range
                                        return slot.startTime >= off.StartTime && slot.startTime < off.EndTime;
                                    });

                                    const isDisabled = isActuallyBooked || isTimePassed || isSpecificTimeOff;

                                    const offDayEntry = scheduleData.offDays?.find(off => {
                                        if (off.DateOnly !== selectedDateString) return false;
                                        if (!off.StartTime) return true; 
                                        return slot.startTime >= off.StartTime && slot.startTime < off.EndTime;
                                    });
                                    
                                    return (
                                        <button
                                            key={i}
                                            disabled={isDisabled}
                                            onClick={() => setSelectedSlot(slot)}
                                            className={`w-full py-5 px-6 rounded-[1.5rem] border-2 transition-all flex justify-between items-center 
                                                ${isDisabled
                                                    ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-40 cursor-not-allowed'
                                                    : selectedSlot === slot
                                                        ? 'border-[#34d399] bg-[#34d399] text-white shadow-lg shadow-[#34d399]/40'
                                                        : 'border-white dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:border-[#34d399]/50'}`}
                                        >
                                            <span className={`font-black text-lg ${isDisabled ? 'line-through opacity-50' : ''}`}>
                                                {slot.startTime.substring(0, 5)} - {slot.endTime.substring(0, 5)}
                                            </span>
                                            {selectedSlot === slot && !isDisabled && <MdVerified size={24} />}
                                            {isTimePassed && !isActuallyBooked && !isSpecificTimeOff && (
                                                <span className="text-[10px] font-bold uppercase text-slate-400">Expired</span>
                                            )}
                                             {isActuallyBooked && (
                                                <span className="text-[10px] font-bold uppercase text-red-400">Booked</span>
                                            )}
                                            {isSpecificTimeOff && (
                                                <span className="text-[10px] font-bold uppercase text-red-400">{offDayEntry.Reason || "Unavailable"}</span>
                                            )}
                                        </button>
                                    );
                                };

                                return (
                                    <div className="w-full space-y-8">
                                        <div>
                                            <h4 className="font-bold text-slate-400 mb-4 text-xs uppercase tracking-widest">Morning Slots</h4>
                                            <div className="grid grid-cols-1 gap-4">
                                                {morningSlots.length > 0 ? morningSlots.map(renderSlot) : <p className="text-slate-400 italic text-sm">No morning slots</p>}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-slate-400 mb-4 text-xs uppercase tracking-widest">Afternoon Slots</h4>
                                            <div className="grid grid-cols-1 gap-4">
                                                {afternoonSlots.length > 0 ? afternoonSlots.map(renderSlot) : <p className="text-slate-400 italic text-sm">No afternoon slots</p>}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full py-10 opacity-50">
                            <MdSchedule size={60} className="text-slate-300 mb-4" />
                            <p className="text-slate-500 font-bold">Please select an available day to view slots</p>
                        </div>
                    )}
                </div>

                <div className="mt-auto pt-8">
                    <button
                        disabled={!selectedSlot}
                        onClick={() => setStep(3)}
                        className="w-full bg-[#34d399] text-slate-900 font-black py-6 rounded-[1.5rem] disabled:opacity-20 disabled:grayscale transition-all hover:scale-[1.01] active:scale-[0.99] shadow-2xl shadow-[#34d399]/30 text-lg uppercase tracking-widest"
                    >
                        Confirm Booking
                    </button>
                </div>
            </div>
        </div>
    </div>
)}
                        
                        {/* STEP 3: WIDE-FORMAT APPOINTMENT DETAILS */}
                        {step === 3 && (
                            <div className="w-full animate-in fade-in slide-in-from-right-8 duration-500">
                                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl border border-slate-200 dark:border-slate-800 w-full min-h-[500px] flex flex-col">

                                    {/* Header Section */}
                                    <div className="flex items-center gap-4 mb-10">
                                        <div className="bg-[#34d399]/10 p-3 rounded-2xl">
                                            <MdEventNote className="text-[#34d399]" size={28} />
                                        </div>
                                        <div>
                                            <h2 className="text-3xl font-black dark:text-white leading-tight">Appointment Details</h2>
                                            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Finalize your booking</p>
                                        </div>
                                    </div>

                                    {/* Date & Time Confirmation Boxes (Wide 50/50 Split) */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                                        <div className="bg-slate-50 dark:bg-slate-800/40 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 flex flex-col justify-center">
                                            <p className="text-xs font-black uppercase text-[#34d399] mb-2 tracking-tighter">Selected Date</p>
                                            <p className="text-xl font-black dark:text-white">
                                                {new Date(currentYear, currentMonth, selectedDay).toLocaleDateString('en-US', {
                                                    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <div className="bg-slate-50 dark:bg-slate-800/40 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 flex flex-col justify-center">
                                            <p className="text-xs font-black uppercase text-[#34d399] mb-2 tracking-tighter">Scheduled Time</p>
                                            <p className="text-xl font-black dark:text-white uppercase">
                                                {selectedSlot.startTime.substring(0, 5)} — {selectedSlot.endTime.substring(0, 5)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Form Inputs Section */}
                                    <div className="space-y-8 flex-grow">
                                        <div className="grid grid-cols-1 gap-8">
                                            <div className="relative group">
                                                <label className="text-xs font-black uppercase text-slate-500 mb-3 block ml-2 tracking-widest">Appointment Title</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-6 rounded-[1.5rem] bg-slate-50 dark:bg-slate-800 dark:text-white border-2 border-transparent focus:border-[#34d399]/40 focus:bg-white dark:focus:bg-slate-800/80 transition-all outline-none text-lg font-bold shadow-sm"
                                                    placeholder="e.g., Routine Checkup, Consultation"
                                                    value={formData.title}
                                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                />
                                            </div>

                                            <div className="relative group">
                                                <label className="text-xs font-black uppercase text-slate-500 mb-3 block ml-2 tracking-widest">Notes for the doctor (Optional)</label>
                                                <textarea
                                                    className="w-full p-6 rounded-[1.5rem] bg-slate-50 dark:bg-slate-800 dark:text-white h-32 border-2 border-transparent focus:border-[#34d399]/40 focus:bg-white dark:focus:bg-slate-800/80 transition-all outline-none resize-none text-lg font-medium shadow-sm"
                                                    placeholder="Describe your symptoms or reason for visit..."
                                                    value={formData.notes}
                                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons (Locked to Bottom) */}
                                    <div className="flex flex-col md:flex-row gap-6 mt-10 pt-8 border-t border-slate-100 dark:border-slate-800/50">
                                        <button
                                            onClick={() => setStep(2)}
                                            className="px-10 py-6 rounded-[1.5rem] font-black text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-lg uppercase tracking-widest"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={handleFinalSubmit}
                                            disabled={isBooking}
                                            className={`flex-grow py-6 bg-[#34d399] text-slate-900 font-black rounded-[1.5rem] px-12 shadow-2xl shadow-[#34d399]/30 transition-all flex items-center justify-center gap-3 text-lg uppercase tracking-widest
                        ${isBooking ? 'opacity-50 cursor-wait' : 'hover:scale-[1.01] active:scale-[0.99] hover:brightness-105'}`}
                                        >
                                            {isBooking ? (
                                                <span className="animate-pulse">Processing...</span>
                                            ) : (
                                                <>Confirm & Proceed to Payment <MdArrowForward size={24} /></>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STEP 4: PAYMENT */}
                        {step === 4 && (
                            <div className="w-full max-w-7xl mx-auto px-4 py-8 min-h-[60vh]">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

                                    {/* LEFT COLUMN: UPDATED BILLING (No Service Fee) */}
                                    <div className="lg:col-span-4 space-y-6">
                                        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-xl border border-slate-200 dark:border-slate-800 sticky top-24">
                                            <div className="flex items-center justify-between mb-6">
                                                <h3 className="text-xl font-black dark:text-white">Billing Summary</h3>
                                                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full font-bold uppercase tracking-widest">In-Person</span>
                                            </div>

                                            <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-slate-500 font-medium">Consultation Fee</span>
                                                    <span className="font-bold dark:text-white">${selectedDoctor.fee}.00</span>
                                                </div>
                                                {/* Service Fee removed as requested */}
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-slate-500 font-medium">Booking Fee</span>
                                                    <span className="font-bold text-emerald-500">FREE</span>
                                                </div>

                                                <div className="pt-6 border-t-2 border-dashed border-slate-100 dark:border-slate-800 flex justify-between items-end">
                                                    <div>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total at Reception</p>
                                                        <span className="text-5xl font-black text-[#34d399]">
                                                            ${Number(selectedDoctor.fee).toFixed(2)}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-400 font-bold">USD</p>
                                                </div>
                                            </div>

                                            <div className="mt-8 p-5 bg-slate-50 dark:bg-slate-800/40 rounded-2xl flex items-start gap-3 border border-slate-100 dark:border-slate-700/50">
                                                <div className="p-2 bg-white dark:bg-slate-900 rounded-lg shadow-sm text-[#34d399]">
                                                    <MdShield size={18} />
                                                </div>
                                                <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                                                    Secure reservation. No credit card required to book. Payment is handled directly at the medical facility.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIGHT COLUMN: REFINED CLINIC POLICY */}
                                    <div className="lg:col-span-8">
                                        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-2xl border border-slate-200 dark:border-slate-800 h-full flex flex-col">
                                            <div className="mb-10">
                                                <h2 className="text-3xl font-black mb-2 dark:text-white">Finalize Appointment</h2>
                                                <p className="text-slate-500 font-bold">Review our clinic's arrival and payment policy below.</p>
                                            </div>

                                            <div className="flex-grow">
                                                <div className="bg-[#34d399]/5 rounded-[2.5rem] border-2 border-[#34d399]/10 p-10 relative overflow-hidden group">
                                                    {/* Decorative background icon */}
                                                    <MdHistory className="absolute -right-6 -bottom-6 text-[#34d399]/5 -rotate-12" size={240} />

                                                    <div className="relative z-10">
                                                        <div className="flex items-center gap-5 mb-10">
                                                            <div className="bg-[#34d399] p-5 rounded-[1.5rem] text-slate-900 shadow-xl shadow-[#34d399]/20">
                                                                <MdPayments size={36} />
                                                            </div>
                                                            <div>
                                                                <p className="text-2xl font-black dark:text-white">Pay at Reception</p>
                                                                <div className="flex gap-2 mt-1">
                                                                    <span className="text-[10px] bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-2 py-0.5 rounded font-black uppercase">Cash</span>
                                                                    <span className="text-[10px] bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-2 py-0.5 rounded font-black uppercase">Visa</span>
                                                                    <span className="text-[10px] bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-2 py-0.5 rounded font-black uppercase">Mastercard</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-6">
                                                            <div className="flex items-start gap-4">
                                                                <div className="size-6 rounded-full bg-[#34d399]/20 flex items-center justify-center shrink-0 mt-0.5">
                                                                    <div className="size-2 rounded-full bg-[#34d399]" />
                                                                </div>
                                                                <div>
                                                                    <p className="font-black dark:text-white text-lg">Instant Slot Reservation</p>
                                                                    <p className="text-slate-500 text-sm font-medium">Your time slot is locked immediately upon confirmation.</p>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-start gap-4">
                                                                <div className="size-6 rounded-full bg-[#34d399]/20 flex items-center justify-center shrink-0 mt-0.5">
                                                                    <div className="size-2 rounded-full bg-[#34d399]" />
                                                                </div>
                                                                <div>
                                                                    <p className="font-black dark:text-white text-lg">Payment on Arrival</p>
                                                                    <p className="text-slate-500 text-sm font-medium">Settle your balance at the clinic reception desk 15 minutes before your time.</p>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-start gap-4">
                                                                <div className="size-6 rounded-full bg-rose-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                                                    <div className="size-2 rounded-full bg-rose-500" />
                                                                </div>
                                                                <div>
                                                                    <p className="font-black text-rose-500 text-lg">Strict Cancellation Policy</p>
                                                                    <p className="text-slate-500 text-sm font-medium">Cancellations may be made within 24 hours of booking only.</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex flex-col sm:flex-row gap-6 mt-10 pt-8 border-t border-slate-100 dark:border-slate-800/50">
                                                <button
                                                    onClick={() => setStep(3)}
                                                    className="px-10 py-6 text-slate-400 font-black hover:bg-slate-100 dark:hover:bg-slate-800 rounded-[1.5rem] transition-all uppercase tracking-widest text-sm"
                                                >
                                                    Back
                                                </button>
                                                <button
                                                    onClick={processPayment}
                                                    disabled={isSubmitting}
                                                    className={`flex-[2] py-6 bg-[#34d399] text-slate-900 font-black rounded-[1.5rem] shadow-2xl shadow-[#34d399]/30 transition-all flex items-center justify-center gap-3 text-xl uppercase tracking-widest
                                ${isSubmitting ? 'opacity-50 cursor-wait' : 'hover:scale-[1.01] active:scale-[0.99]'}`}
                                                >
                                                    {isSubmitting ? (
                                                        <span className="flex items-center gap-3">
                                                            <div className="size-5 border-4 border-slate-900/20 border-t-slate-900 rounded-full animate-spin" />
                                                            Confirming...
                                                        </span>
                                                    ) : (
                                                        <>Book Appointment Now <MdArrowForward size={28} /></>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                    {/* STEP 5: SUMMARY (NO TIMELINE) */}
                    {step === 5 && (
                        <div className="lg:col-span-12 w-full flex flex-col items-center justify-center animate-in fade-in zoom-in duration-700">
                            <div className="w-full max-w-5xl">

                                {/* Header - Screen Only */}
                                <div className="text-center mb-12 print:hidden">
                                    <div className="inline-flex items-center justify-center w-20 h-20 bg-[#34d399]/10 rounded-full mb-6">
                                        <MdVerified size={45} className="text-[#34d399]" />
                                    </div>
                                    <h1 className="text-5xl font-black dark:text-white mb-3 tracking-tight">Booking Confirmed!</h1>
                                    <p className="text-slate-500 dark:text-slate-400 text-xl">Your appointment has been successfully scheduled.</p>
                                </div>

                                {/* The Official Record Card */}
                                <div id="printable-receipt" className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 relative">

                                    {/* Header Bar */}
                                    <div className="bg-[#34d399]/5 border-b border-[#34d399]/10 px-10 py-8 flex justify-between items-center">
                                        <div>
                                            <p className="text-[10px] font-black text-[#34d399] uppercase tracking-[0.2em] mb-1">Official Record</p>
                                            <h2 className="text-2xl font-black dark:text-white leading-tight">Digital Appointment Receipt</h2>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Issue Date</p>
                                            <p className="text-lg font-bold dark:text-white">
                                                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="p-10 grid grid-cols-1 lg:grid-cols-3 gap-12">
                                        <div className="lg:col-span-2 space-y-10">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

                                                {/* Doctor Info */}
                                                <div className="flex gap-4">
                                                    <div className="w-16 h-16 bg-[#34d399]/10 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden border border-slate-100 dark:border-slate-800">
                                                        <img
                                                            src={selectedDoctor?.image || "/default-dr.png"}
                                                            className="w-full h-full object-cover"
                                                            alt="Doctor"
                                                        />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Doctor</p>
                                                        <p className="text-xl font-black dark:text-white leading-tight">{selectedDoctor?.name}</p>
                                                        <p className="text-sm text-slate-500">{selectedDoctor?.specialization}</p>
                                                    </div>
                                                </div>

                                                {/* Date & Time */}
                                                <div className="flex gap-4">
                                                    <div className="w-16 h-16 bg-[#34d399]/10 rounded-2xl flex items-center justify-center shrink-0">
                                                        <MdCalendarToday size={32} className="text-[#34d399]" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Date & Time</p>
                                                        <p className="text-xl font-black dark:text-white">{formData.date}</p>
                                                        <p className="text-sm text-[#34d399] font-bold">{selectedSlot?.startTime} - {selectedSlot?.endTime}</p>
                                                    </div>
                                                </div>

                                                {/* Location */}
                                                <div className="flex gap-4 md:col-span-2 border-t border-slate-50 dark:border-slate-800 pt-8">
                                                    <div className="w-16 h-16 bg-[#34d399]/10 rounded-2xl flex items-center justify-center shrink-0">
                                                        <MdLocationOn size={32} className="text-[#34d399]" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Clinic Location</p>
                                                        <p className="text-xl font-black dark:text-white">{selectedDoctor?.address || "Main Medical Center"}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Buttons - Hidden from PDF via Logic */}
                                            <div className="action-bar flex flex-wrap gap-4 pt-4 print:hidden">
                                                <button
                                                    onClick={() => {
                                                        const element = document.getElementById('printable-receipt');
                                                        const clone = element.cloneNode(true);

                                                        // Remove UI-only elements from clone
                                                        const actionBar = clone.querySelector('.action-bar');
                                                        if (actionBar) actionBar.remove();

                                                        // FORCE A4 LAYOUT
                                                        Object.assign(clone.style, {
                                                            width: "210mm",
                                                            height: "297mm",
                                                            maxWidth: "none",
                                                            margin: "0",
                                                            padding: "15mm",
                                                            borderRadius: "0",
                                                            boxShadow: "none",
                                                            border: "none",
                                                            backgroundColor: "white",
                                                            display: "flex",
                                                            flexDirection: "column"
                                                        });

                                                        const opt = {
                                                            margin: 0,
                                                            filename: `Receipt_${user?.Username || 'Appointment'}.pdf`,
                                                            image: { type: 'jpeg', quality: 1.0 },
                                                            html2canvas: {
                                                                scale: 2,
                                                                useCORS: true,
                                                                backgroundColor: "#FFFFFF",
                                                                windowWidth: 794,
                                                            },
                                                            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true }
                                                        };

                                                        html2pdf().set(opt).from(clone).save();
                                                    }}
                                                    className="bg-white text-emerald-600 border-2 border-emerald-500/20 px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-emerald-50 hover:border-emerald-500 transition-all shadow-sm"
                                                >
                                                    <MdPictureAsPdf className="text-emerald-500" /> Download Receipt
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        const title = `Appointment: Dr. ${selectedDoctor?.name}`;
                                                        const location = selectedDoctor?.address || 'Medical Center';
                                                        const dateStr = formData.date.replace(/-/g, '');
                                                        const timeInput = selectedSlot?.startTime || "09:00 AM";
                                                        const [timePart, modifier] = timeInput.split(' ');
                                                        let [hours, minutes] = timePart.split(':');
                                                        if (modifier === 'PM' && hours !== '12') hours = parseInt(hours, 10) + 12;
                                                        if (modifier === 'AM' && hours === '12') hours = '00';
                                                        const formattedHours = hours.toString().padStart(2, '0');
                                                        const startTimeStr = `${formattedHours}${minutes}00`;
                                                        const endHours = (parseInt(hours, 10) + 1).toString().padStart(2, '0');
                                                        const endTimeStr = `${endHours}${minutes}00`;
                                                        const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${dateStr}T${startTimeStr}/${dateStr}T${endTimeStr}&details=Appointment confirmed with Dr. ${selectedDoctor?.name}&location=${encodeURIComponent(location)}`;
                                                        window.open(url, '_blank');
                                                    }}
                                                    className="relative group bg-[#34d399] text-slate-900 px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:scale-105 transition-all shadow-lg overflow-hidden"
                                                >
                                                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-white/0 via-white/40 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></span>
                                                    <MdCalendarToday /> Add to Calendar
                                                </button>
                                            </div>
                                        </div>

                                        {/* QR Code Section */}
                                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] p-8 border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-center">
                                            <div className="bg-white p-4 rounded-3xl mb-6 shadow-md relative overflow-hidden">
                                                <img
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
                                                        `🏥 APPOINTMENT TICKET\n👤 PATIENT: ${user?.Username || 'Guest'}\n👨‍⚕️ DOCTOR: ${selectedDoctor?.name}\n📅 DATE: ${formData.date}\n⏰ TIME: ${selectedSlot?.startTime}`
                                                    )}`}
                                                    alt="QR Code"
                                                    className="w-40 h-40 rendering-pixelated"
                                                />
                                                <div className="absolute top-0 left-0 w-full h-1 bg-[#34d399] shadow-[0_0_15px_#34d399] animate-scan-move print:hidden"></div>
                                            </div>
                                            <p className="text-[10px] font-black text-[#34d399] uppercase mb-2">Check-in Terminal</p>
                                            <p className="text-xs text-slate-500 font-medium">Scan for instant check-in</p>
                                        </div>
                                    </div>

                                    {/* WATERMARK - Visible only on Print */}
                                    <div className="hidden print-only-block absolute bottom-8 left-0 w-full text-center">
                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.5em]">
                                            Powered by CuraAi
                                        </p>
                                    </div>
                                </div>

                                {/* Back to Dashboard */}
                                <div className="text-center mt-12 print:hidden">
                                    <button
                                        onClick={() => navigate('/appointments')}
                                        className="text-slate-400 font-bold hover:text-[#34d399] transition-colors flex items-center gap-2 mx-auto uppercase text-xs tracking-widest"
                                    >
                                        <MdArrowBack /> view Appointments History
                                    </button>
                                </div>
                            </div>

                            <style dangerouslySetInnerHTML={{
                                __html: `
                @keyframes scan-move {
                    0% { top: 10%; opacity: 0; }
                    50% { top: 50%; opacity: 1; }
                    100% { top: 90%; opacity: 0; }
                }
                .animate-scan-move { animation: scan-move 3s ease-in-out infinite; }
                .rendering-pixelated { image-rendering: pixelated; }

                /* This class only shows up when html2pdf captures the clone */
                .print-only-block { display: none; }
                @media print {
                    .print-only-block { display: block !important; }
                }
            `
                            }} />
                        </div>
                    )}


                    {/* SIDEBAR - Only visible if step < 5 */}
                    {step < 4 && (
                        <aside className="lg:col-span-4 space-y-6">
                            <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 shadow-xl border border-slate-200 dark:border-slate-800">

                                {/* Profile Header */}
                                <div className="flex items-center gap-4 mb-6">
                                    <img
                                        src={selectedDoctor.image}
                                        className="w-16 h-16 rounded-2xl object-cover border-2 border-[#34d399]/20 p-0.5"
                                        alt={selectedDoctor.name}
                                    />
                                    <div>
                                        <h4 className="font-black dark:text-white text-lg">Dr. {selectedDoctor.name}</h4>
                                        <p className="text-[#34d399] text-xs font-bold uppercase tracking-wider">{selectedDoctor.specialty}</p>
                                        <div className="flex items-center gap-1 mt-1 text-orange-400">
                                            <MdStar size={14} />
                                            <span className="text-xs font-bold text-slate-500">
                                                {selectedDoctor.rating} ({selectedDoctor.totalReviews} reviews)
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-5">

                                    {/* Dynamic Location from ClinicLocation */}
                                    <div className="flex items-start gap-3">
                                        <MdLocationOn className="text-slate-400 mt-1" size={18} />
                                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400 leading-tight">
                                            {selectedDoctor.address}
                                        </p>
                                    </div>

                                    {/* Dynamic Experience from YearsOfExperience */}
                                    <div className="flex items-start gap-3">
                                        <MdHistory className="text-slate-400 mt-1" size={18} />
                                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                            {selectedDoctor.experience} Years of Experience
                                        </p>
                                    </div>

                                    {/* Dynamic Selection Area with Animation */}
                                    <AnimatePresence>
                                        {selectedDay && selectedSlot && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="bg-[#34d399]/5 dark:bg-[#34d399]/10 p-4 rounded-2xl border border-dashed border-[#34d399]/30 mt-2"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-[#34d399] p-2 rounded-lg text-white">
                                                        <MdEventAvailable size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black uppercase text-slate-400 leading-none">Appointment Details</p>
                                                        <p className="text-sm font-bold dark:text-white mt-1">
                                                            {monthNames[currentMonth]} {selectedDay}, {currentYear}
                                                        </p>
                                                        <p className="text-xs font-black text-[#34d399] uppercase">
                                                            {selectedSlot.startTime.substring(0, 5)} — {selectedSlot.endTime.substring(0, 5)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Pricing & Secure Badge */}
                                    <div className="pt-4 flex justify-between items-end">
                                        <div>
                                            <span className="text-slate-400 uppercase text-[10px] font-black block mb-1">Consultation Fee</span>
                                            <span className="text-2xl font-black dark:text-white tracking-tight">
                                                ${selectedDoctor.fee}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl">
                                            <MdShield className="text-[#34d399]" size={14} />
                                            <span className="text-[10px] font-black text-slate-500 uppercase">Verified</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    )}
                </div>
            </main>
        </div>
    );
};

export default BookingPage;