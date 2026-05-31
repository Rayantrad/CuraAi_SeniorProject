import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Link } from "react-router-dom";
import {
    MdEdit, MdPhone, MdBloodtype, MdLanguage, MdVerified, MdEvent, MdAccessTime, MdDelete, MdAdd,
    MdWarning, MdAssignmentTurnedIn, MdLocationOn, MdVideoCall, MdEventBusy, MdCancel,
    MdPerson, MdCake, MdAccountBalanceWallet, MdHistory, MdChevronRight, MdLocalHospital, MdClose, MdQrCode2,
    MdMoreVert, MdCheckCircle, MdMedicalServices, MdCalendarToday, MdAssignment
} from 'react-icons/md';
import { motion, AnimatePresence } from 'framer-motion';
import { usePatient } from '../../Context/PatientContext';
import { useProviders } from '../../Context/ProviderContext';
import html2pdf from 'html2pdf.js';
import toast from 'react-hot-toast';

// --- SUB-COMPONENT: FULL EDIT MODAL ---
const EditProfileModal = ({ isOpen, onClose }) => {
    const { profile, updateProfile } = usePatient();
    const [formData, setFormData] = useState({});
    const [previewUrl, setPreviewUrl] = useState(null);
    const fileInputRef = useRef(null);
    const [phoneNumbers, setPhoneNumbers] = useState([]);

    useEffect(() => {
        if (isOpen && profile) {
            const rawDate = profile?.DateOfBirth ? new Date(profile.DateOfBirth) : null;
            const formattedDate = rawDate ? rawDate.toLocaleDateString('en-CA') : "";
            setFormData({
                ...profile,
                DateOfBirth: formattedDate,
            });
            setPreviewUrl(profile.ProfilePhoto ? `http://localhost:5000${profile.ProfilePhoto}` : null);
        }
    }, [isOpen, profile]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, ProfilePhotoFile: file }));
            setPreviewUrl(URL.createObjectURL(file));
        }

    };

    useEffect(() => {
        if (isOpen) {
            // 1. Calculate the exact width of the scrollbar
            const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

            // 2. Lock the body but add padding to the right so it doesn't jump
            document.body.style.overflow = 'hidden';
            document.body.style.paddingRight = `${scrollbarWidth}px`;
        } else {
            // 3. Reset everything when closed
            document.body.style.overflow = 'unset';
            document.body.style.paddingRight = '0px';
        }

        return () => {
            document.body.style.overflow = 'unset';
            document.body.style.paddingRight = '0px';
        };
    }, [isOpen]);


    useEffect(() => {
        if (isOpen) {
            // Safe check: convert to string first, then split
            const phoneData = String(profile?.PhoneNumber || "");

            if (phoneData && phoneData !== "null" && phoneData !== "undefined") {
                setPhoneNumbers(phoneData.split(',').map(n => n.trim()));
            } else {
                setPhoneNumbers([""]); // Fallback to one empty input row
            }
        }
    }, [isOpen, profile?.PhoneNumber]);

    // 2. Handle changing a specific row
    const handlePhoneChange = (index, newValue) => {
        const updated = [...phoneNumbers];
        updated[index] = newValue;
        setPhoneNumbers(updated);
    };

    // 3. Add a new row
    const addPhoneRow = () => setPhoneNumbers([...phoneNumbers, ""]);

    // 4. Remove a row
    const removePhoneRow = (index) => {
        const updated = phoneNumbers.filter((_, i) => i !== index);
        setPhoneNumbers(updated.length ? updated : [""]);
    };


    const handleSave = async (e) => {
        e.preventDefault();

        if (formData.DateOfBirth) {
            const birthDate = new Date(formData.DateOfBirth);
            const cutoffDate = new Date();
            cutoffDate.setFullYear(cutoffDate.getFullYear() - 16);
    
            // If the selected birth date is after the cutoff date, they are too young
            if (birthDate > cutoffDate) {
                toast.error("You must be at least 16 years old to register.");
                return;
            }
        }

        // 1. Join the array into a comma-separated string for the backend to process
        const finalPhoneString = phoneNumbers
            .filter(num => num.trim() !== "") // Don't save empty boxes
            .join(',');

        // 2. Add it to your update object
        const dataToSubmit = {
            ...formData,
            PhoneNumber: finalPhoneString
        };

        const result = await updateProfile(dataToSubmit);
        if (result.success) onClose();
    };


    const getMinAgeDate = () => {
        const today = new Date();
        const maxYear = today.getFullYear() - 16;
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        
        return `${maxYear}-${month}-${day}`; // Format: YYYY-MM-DD
      };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 !m-0 !p-0 bg-slate-900/60 backdrop-blur-xl z-[999] flex items-center justify-center">
            <div className="bg-white rounded-[3rem] w-full max-w-5xl max-h-[90vh] overflow-y-auto p-10 shadow-2xl border border-slate-100">
                <div className="flex justify-between items-center mb-8 border-b pb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-[#34d399]">Update Patient Information</h2>
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-widest mt-1">Refine your clinical and personal profile</p>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all">✕</button>
                </div>

                <form onSubmit={handleSave} className="space-y-8">
                    {/* Photo Upload Section */}
                    <div className="flex flex-col items-center gap-4 bg-slate-50 p-6 rounded-[2rem]">
                        <img
                            src={previewUrl || "https://via.placeholder.com/150"}
                            className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                            alt="Preview"
                        />
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                        <button type="button" onClick={() => fileInputRef.current.click()} className="text-xs font-bold text-[#34d399] uppercase tracking-wider">Change Profile Photo</button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormInput label="First Name" name="FirstName" value={formData.FirstName || ""} onChange={handleChange} />
                        <FormInput label="Last Name" name="LastName" value={formData.LastName || ""} onChange={handleChange} />
                        <FormSelect label="Gender" name="Gender" value={formData.Gender} onChange={handleChange} options={["Male", "Female"]} />
                        <FormInput label="Birth Date" name="DateOfBirth" max={getMinAgeDate()} type="date" value={formData.DateOfBirth || ""} onChange={handleChange} />
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase text-slate-400 ml-2 tracking-widest">
                                Contact Numbers
                            </label>

                            {phoneNumbers.map((phone, index) => (
                                <div key={index} className="flex gap-2 animate-in slide-in-from-left-2 duration-300">
                                    <div className="relative flex-1">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500">
                                            <MdPhone size={16} />
                                        </span>
                                        <input
                                            value={phone}
                                            onChange={(e) => handlePhoneChange(index, e.target.value)}
                                            className="w-full pl-12 pr-4 py-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-700"
                                            placeholder="+961..."
                                        />
                                    </div>

                                    {/* Remove Button - Only show if more than one row exists */}
                                    {phoneNumbers.length > 1 && (
                                        <button
                                            onClick={() => removePhoneRow(index)}
                                            className="p-4 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-colors"
                                        >
                                            <MdDelete size={20} />
                                        </button>
                                    )}
                                </div>
                            ))}

                            {/* Add Number Button */}
                            <button
                                type="button"
                                onClick={addPhoneRow}
                                className="flex items-center gap-2 px-4 py-2 text-emerald-600 font-black text-[10px] uppercase tracking-widest hover:bg-emerald-50 rounded-xl transition-all"
                            >
                                <MdAdd size={18} /> Add another number
                            </button>
                        </div>
                        <FormInput label="Address" name="Address" value={formData.Address || ""} onChange={handleChange} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t">
                        <FormSelect label="Blood Type" name="BloodType" value={formData.BloodType} onChange={handleChange} options={['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']} />
                        <FormInput label="Insurance" name="InsuranceProvider" value={formData.InsuranceProvider || ""} onChange={handleChange} />
                        <FormInput label="Budget ($)" name="Budget" type="number" value={formData.Budget || ""} onChange={handleChange} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
                        <FormInput label="Chronic Diseases" name="ChronicDisease" value={formData.ChronicDisease || ""} onChange={handleChange} placeholder="e.g. Diabetes, Hypertension" />
                        <FormInput label="Active Allergies" name="Allergies" value={formData.Allergies || ""} onChange={handleChange} placeholder="Separated by commas" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
                        <FormSelect label="Preferred Doctor Gender" name="PrefferedDrGender" value={formData.PrefferedDrGender} onChange={handleChange} options={["No Preference", "Male", "Female"]} />
                        <FormInput label="Preferred Languages" name="PrefferesDrLanguage" value={formData.PrefferesDrLanguage || ""} onChange={handleChange} />
                    </div>

                    <button type="submit" className="w-full bg-[#34d399] text-white py-5 rounded-2xl font-bold uppercase tracking-widest shadow-lg hover:bg-[#34d399] transition-all flex items-center justify-center gap-3">
                        <MdAssignmentTurnedIn size={20} /> Confirm Updates
                    </button>
                </form>
            </div>
        </div>
    );
};

// --- MAIN DASHBOARD ---
const PatientDashboard = () => {
    const { profile, loading, fetchAppointments } = usePatient();
    const [isEditOpen, setIsEditOpen] = useState(false);
    const { appointments, cancelAppointment } = usePatient();
    const { allProviders } = useProviders();
    const [selectedAppt, setSelectedAppt] = useState(null);

    useEffect(() => {
        if (profile?.PatientID) {
            fetchAppointments();
        }
    }, [profile?.PatientID]); // Runs once when the PatientID is available

    // 3. Your simplified logic remains the same
    const { scheduled, completed } = useMemo(() => {
        // 1. Ensure we have a valid list
        const rawList = Array.isArray(appointments) ? appointments : [];

        // 2. ENHANCE the list with Doctor details first
        const enhancedList = rawList.map(appt => {
            const doc = allProviders.find(d =>
                String(d.DoctorID) === String(appt.DoctorID) ||
                String(d.id) === String(appt.DoctorID)
            );

            // Handle the photo logic
            let finalPhoto = "/default-doctor.png";
            if (doc?.image || appt.DoctorPhoto) {
                const photoSource = doc?.image || appt.DoctorPhoto;
                finalPhoto = photoSource.startsWith('http')
                    ? photoSource
                    : `http://localhost:5000${photoSource}`;
            }

            // Return the full object so appt.DoctorName etc. work in your UI
            return {
                ...appt,
                DoctorName: doc?.name || appt.DoctorName || "Unknown Doctor",
                DoctorPhoto: finalPhoto,
                DoctorLocation: doc?.address || appt.address || "Clinic Location",
                Specialization: doc?.specialty || appt.Specialization || "Medical Specialist",
                Medicines: Array.isArray(appt.Medicines) ? appt.Medicines : []
            };
        });

        // 3. Filter and Sort the ENHANCED list
        const scheduled = enhancedList
            .filter(a => a.Status?.trim() === 'Scheduled')
            .sort((a, b) => new Date(a.Date) - new Date(b.Date));

        const completed = enhancedList
            .filter(a => a.Status?.trim() === 'Completed')
            .sort((a, b) => new Date(b.Date) - new Date(a.Date));

        return { scheduled, completed };

        // Add allProviders to the dependency array so it updates if doctors load late
    }, [appointments, allProviders]);


    if (loading || !profile) return (
        <div className="flex items-center justify-center h-full">
            <div className="w-10 h-10 border-4 border-[#34d399] border-t-transparent rounded-full animate-spin"></div>
        </div>
    );


    return (
        <div className="space-y-8 animate-in fade-in duration-700 pb-10">
            {/* Header Section */}
            {/* --- EMERALD PRO PROFILE SECTION --- */}
            <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-8 relative overflow-visible">
                <div className="flex flex-col md:flex-row items-center md:items-center gap-8 w-full">
                    {/* 1. Profile Photo: Now stacks on mobile, stays level on desktop */}
                    <div className="relative flex-shrink-0">
                        <img
                            src={profile.ProfilePhoto ? `http://localhost:5000${profile.ProfilePhoto}` : "https://via.placeholder.com/150"}
                            className="w-44 h-44 md:w-48 md:h-48 rounded-[3rem] object-cover shadow-2xl border-8 border-white -md:-mt-24 transform hover:scale-105 transition-all duration-500"
                            alt="Patient"
                        />
                        {/* Emerald Verification Badge */}
                        <div className="absolute -bottom-2 -right-2 bg-emerald-600 text-white p-2.5 rounded-2xl border-4 border-white shadow-lg">
                            <MdVerified size={24} />
                        </div>
                    </div>

                    {/* 2. Text Content: Stacked on mobile, aligned with photo on desktop */}
                    <div className="text-center md:text-left pt-2">
                        <div className="flex justify-center md:justify-start items-center gap-2 mb-3">

                            <div className="flex items-center gap-1.5 text-[10px] uppercase font-black text-emerald-600 ml-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                Active Member
                            </div>
                        </div>

                        {/* Bigger, Bolder Name */}
                        <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-none mb-3">
                            {profile.FirstName} {profile.LastName}
                        </h1>

                        {/* Email */}
                        <div className="flex justify-center md:justify-start items-center gap-3 text-slate-400 font-bold text-base">
                            <span className="text-emerald-500">@</span>
                            <span className="tracking-wide">{profile.userEmail || "patient@cura-health.com"}</span>
                        </div>
                    </div>
                </div>

                {/* 3. Action Button: All Emerald Green */}
                <button
                    onClick={() => setIsEditOpen(true)}
                    className="w-full md:w-auto flex items-center justify-center gap-3 bg-emerald-600 text-white px-6 py-3 rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-[0_10px_25px_-5px_rgba(16,185,129,0.4)] hover:bg-emerald-700 transition-all active:scale-95"
                >
                    <MdEdit size={20} /> Edit Profile
                </button>
            </div>


            {/* OUTER GRID CONTAINER - Perfectly aligned with the rest of your dashboard */}
            {/* MAIN CONTAINER */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-8 pb-8 antialiased">

                {/* LEFT COLUMN: IDENTITY & CLINICAL */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                        {/* 1. PERSONAL IDENTITY */}
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/50 flex flex-col justify-between transition-all hover:shadow-md">
                            <div>
                                <h3 className="text-[10px] font-black text-[#059669] mb-10 flex items-center gap-3 uppercase tracking-[0.2em]">
                                    <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center">
                                        <MdPerson size={18} />
                                    </div>
                                    Personal Identity
                                </h3>

                                <div className="grid grid-cols-2 gap-x-6 gap-y-10 items-start">
                                    <InfoItem label="Full Name" value={`${profile.FirstName} ${profile.LastName}`} />
                                    <InfoItem label="Phone" value={profile.PhoneNumber} />
                                    <InfoItem label="Gender" value={profile.Gender} />
                                    <InfoItem label="Date of Birth" value={new Date(profile.DateOfBirth).toLocaleDateString()} />
                                </div>
                            </div>

                            <div className="mt-10 pt-8 border-t border-slate-50">
                                <InfoItem label="Residential Address" value={profile.Address} />
                            </div>
                        </div>

                        {/* 2. CLINICAL BASICS */}
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/50 flex flex-col transition-all hover:shadow-md">
                            <h3 className="text-[10px] font-black text-[#059669] mb-10 flex items-center gap-3 uppercase tracking-[0.2em]">
                                <div className="w-8 h-8 bg-emerald-50 rounded-xl flex items-center justify-center">
                                    <MdHistory size={18} />
                                </div>
                                Clinical Basics
                            </h3>

                            <div className="space-y-8">
                                {/* Enhanced Blood Type Box */}
                                <div className="bg-gradient-to-br from-emerald-50/50 to-white p-6 rounded-[2rem] flex items-center justify-between border border-emerald-100/50">
                                    <div>
                                        <p className="text-[9px] font-black text-emerald-600/60 uppercase tracking-widest mb-1">Blood Type</p>
                                        <p className="text-3xl font-black text-slate-900 leading-none">{profile.BloodType}</p>
                                    </div>
                                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                        <MdBloodtype className="text-emerald-500" size={30} />
                                    </div>
                                </div>

                                <InfoItem label="Chronic Disease" value={profile.ChronicDisease || "None Reported"} />

                                <div>
                                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3">Active Allergies</p>
                                    <div className="flex flex-wrap gap-2">
                                        {profile.Allergies ? profile.Allergies.split(',').map(tag => (
                                            <span key={tag} className="bg-rose-50 text-rose-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase border border-rose-100/30 tracking-wider">
                                                {tag.trim()}
                                            </span>
                                        )) : <span className="text-xs text-slate-300 font-bold uppercase tracking-widest">Clear</span>}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: BUDGET & PREFERENCES */}
                <div className="space-y-8">

                    {/* 3. BUDGET CARD */}
                    <div className="bg-[#059669] p-6 rounded-[2.5rem] text-white shadow-[0_20px_40px_-12px_rgba(5,150,105,0.25)] relative overflow-hidden group h-[135px] max-h-[135px] flex flex-col justify-between">
                        {/* Background Circle with subtle pulse animation added */}
                        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-16 -mt-24 transition-transform group-hover:scale-110 duration-700"></div>
                        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl transition-transform group-hover:scale-110 duration-700 animate-pulse"></div>

                        {/* Header Row */}
                        <div className="flex items-center justify-between relative z-10">
                            <p className="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">Health Budget</p>
                            <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-12">
                                <MdAccountBalanceWallet size={20} />
                            </div>
                        </div>

                        {/* Bottom Row - Side by Side to fit 135px height */}
                        <div className="relative z-10 flex items-end justify-between gap-4">
                            <h2 className="text-3xl font-black tracking-tighter leading-none">
                                ${profile.Budget?.toLocaleString() || "0.00"}
                            </h2>

                            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 shrink-0">
                                <span className="text-[7px] font-black uppercase opacity-60 tracking-widest">Insurance</span>
                                <p className="text-[11px] font-bold tracking-tight whitespace-nowrap">
                                    {profile.InsuranceProvider || "Private Patient"}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* 4. PREFERENCES */}
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase mb-8 tracking-[0.2em]">Preferences</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100/50 hover:bg-white transition-colors">
                                <div className="flex items-center gap-3">
                                    <MdPerson className="text-slate-300" size={18} />
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dr. Gender</span>
                                </div>
                                <span className="text-[11px] font-bold text-slate-800">{profile.PrefferedDrGender || "No Preference"}</span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100/50 hover:bg-white transition-colors">
                                <div className="flex items-center gap-3">
                                    <MdLanguage className="text-slate-300" size={18} />
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Language</span>
                                </div>
                                <span className="text-[11px] font-bold text-slate-800">{profile.PrefferesDrLanguage || "Arabic"}</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

  
            {/* SECTION 2: MEDICAL HISTORY TIMELINE */}
            <section className="mt-16 antialiased">
                <div className="flex flex-col mb-16 ">
                    <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-3">Timeline</h3>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Medical Journey & Results</h2>
                </div>

                {/* Centered Timeline Container */}
                <div className="relative max-w-6xl mx-auto px-4">
                    {/* The Center Line */}
                    <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-px bg-slate-200 hidden md:block"></div>

                    <div className="space-y-12 md:space-y-0">
                        {completed.length > 0 ? [...completed].reverse().map((appt, index) => {
                            const isLeft = index % 2 === 0;

                            return (
                                <div key={appt.AppointmentID} className={`relative flex flex-col md:flex-row items-center w-full mb-12 ${isLeft ? 'md:justify-start' : 'md:justify-end'}`}>
                                    {/* Timeline Center Icon */}
                                    <div className="absolute left-1/2 transform -translate-x-1/2 hidden md:flex items-center justify-center z-10">
                                        <div className="w-10 h-10 bg-white border-4 border-slate-50 rounded-full flex items-center justify-center shadow-sm">
                                            <div className={`w-3 h-3 rounded-full ${appt.Medicines?.length > 0 ? 'bg-emerald-500' : 'bg-blue-400'}`}></div>
                                        </div>
                                    </div>

                                    {/* Card Content */}
                                    <div className={`w-full md:w-[45%] group`}>
                                        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:shadow-lg hover:border-emerald-100 transition-all duration-500 relative">

                                            {/* Date Label Floating outside on Desktop */}
                                            <div className={`hidden md:block absolute top-2 ${isLeft ? '-right-40' : '-left-40'} w-32`}>
                                                <p className={`text-[10px] font-black text-slate-600 uppercase tracking-widest ${isLeft ? 'text-left' : 'text-right'}`}>
                                                    {new Date(appt.Date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </p>
                                                <p className={`text-[9px] font-bold text-slate-500 ${isLeft ? 'text-left' : 'text-right'}`}>
                                                    {appt.StartTime || "10:30 AM"}
                                                </p>
                                            </div>

                                            {/* Mobile Date Label */}
                                            <p className="md:hidden text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">
                                                {new Date(appt.Date).toLocaleDateString()}
                                            </p>

                                            <div className="flex flex-col gap-4">
                                                <div className="flex justify-between items-start">
                                                    <h4 className="text-xl font-black text-slate-900 leading-tight">
                                                        {appt.Title || "Medical Consultation"}
                                                    </h4>
                                                    <button className="text-slate-300 hover:text-slate-600">
                                                        <MdMoreVert size={20} />
                                                    </button>
                                                </div>

                                                <p className="text-sm font-medium text-slate-500 leading-relaxed">
                                                    {appt.FinalDiagnosis || "Routine assessment with recorded normal progress."}
                                                </p>

                                                <div className="pt-4 mt-2 border-t border-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                                    <div className="flex items-center gap-3">
                                                        {/* Profile Photo Linked to Details */}
                                                        <Link
                                                            to={`/doctor/${appt.DoctorID}`} // Dynamic link to specific doctor
                                                            className="relative group/photo"
                                                        >
                                                            <div className="w-8 h-8 rounded-full bg-slate-100 overflow-hidden border-2 border-white shadow-sm ring-1 ring-slate-100 group-hover/photo:ring-emerald-400 transition-all">
                                                                <img
                                                                    src={appt.DoctorPhoto}
                                                                    alt={appt.DoctorName}
                                                                    className="w-full h-full object-cover group-hover/photo:scale-110 transition-transform duration-300"
                                                                    onError={(e) => { e.target.src = "/default-avatar.png"; }} // Fallback if image fails
                                                                />
                                                            </div>

                                                            {/* Subtle tooltip on hover */}
                                                            <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[8px] px-2 py-1 rounded opacity-0 group-hover/photo:opacity-100 transition-opacity whitespace-nowrap">
                                                                View Profile
                                                            </span>
                                                        </Link>

                                                        <div className="flex flex-col">
                                                            <span className="text-[11px] font-black text-slate-900 leading-none">
                                                                Dr. {appt.DoctorName}
                                                            </span>
                                                            <span className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-tight">
                                                                {appt.Specialization || 'Medical Specialist'}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {appt.Medicines?.length > 0 && (
                                                        <button
                                                            onClick={() => setSelectedAppt(appt)}
                                                            className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline"
                                                        >
                                                            View Prescription →
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        }) : (
                            <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-100">
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No Medical Records to display</p>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Prescription Modal Component */}
            {selectedAppt && (
                <PrescriptionModal
                    isOpen={!!selectedAppt}
                    onClose={() => setSelectedAppt(null)}
                    appt={selectedAppt}
                />
            )}

            {isEditOpen && <EditProfileModal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} />}
        </div>
    );
};

// UI Helper Components
const InfoItem = ({ label, value }) => {
    // 1. Convert to string and check for the comma from your GROUP_CONCAT
    const stringValue = String(value || "");
    const isList = stringValue.includes(',');

    return (
        <div className="flex flex-col gap-1">
            {/* Label: Minimalist & Professional */}
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest opacity-80">
                {label}
            </p>

            {isList ? (
                /* 2. FORCE VERTICAL STACK using flex-col */
                <div className="flex flex-col gap-2 mt-1">
                    {stringValue.split(',').map((item, i) => (
                        <div key={i} className="flex items-center gap-2 w-full group">
                            {/* Emerald Green Bullet Point */}
                            <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-emerald-500/40 group-hover:bg-emerald-500 transition-colors" />

                            <span className="text-sm font-bold text-slate-700 whitespace-nowrap">
                                {item.trim()}
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                /* 3. Standard Single Value (Name, Gender, etc.) */
                <p className="text-sm font-bold text-slate-700 leading-snug">
                    {stringValue || "—"}
                </p>
            )}
        </div>
    );
};



const FormInput = ({ label, ...props }) => (
    <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase text-slate-400 ml-2">{label}</label>
        <input {...props} className="p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-[#059669] transition-all font-semibold text-slate-800 placeholder:text-slate-300" />
    </div>
);

const FormSelect = ({ label, options, ...props }) => (
    <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase text-slate-400 ml-2">{label}</label>
        <select {...props} className="p-4 bg-slate-50 rounded-2xl border-none font-semibold text-slate-700 focus:ring-2 focus:ring-[#059669]">
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);

const PrescriptionModal = ({ isOpen, onClose, appt }) => {
    const { profile } = usePatient();

    if (!isOpen || !appt) return null;

    // Helper to calculate age
    const patientAge = profile?.DateOfBirth
        ? new Date().getFullYear() - new Date(profile.DateOfBirth).getFullYear()
        : "N/A";

    // --- PDF DOWNLOAD LOGIC ---
    const handleDownloadPDF = () => {
        const element = document.getElementById('printable-prescription');
        const clone = element.cloneNode(true);
        
        // Remove interactive elements from the PDF version
        const closeBtn = clone.querySelector('.close-trigger');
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
            flexDirection: "column",
            backgroundColor: "white"
        });

        const opt = {
            margin: 0,
            filename: `Prescription_${profile?.FirstName || 'Patient'}.pdf`,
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
    };

    return (
        <div className="fixed inset-0 !m-0 backdrop-blur-xl z-[700] flex justify-center overflow-y-auto p-4 md:p-10 bg-slate-900/40">
            <style dangerouslySetInnerHTML={{
                __html: `
                    .bg-emerald-500 { background-color: #10b981 !important; }
                    .bg-slate-900 { background-color: #0f172a !important; }
                    @media screen {
                        .hide-on-screen { display: none !important; }
                    }
                `
            }} />

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                id="printable-prescription"
                className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl flex flex-col relative border border-slate-100 h-fit mb-10"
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

                    <div className="text-right">
                        <p className="text-xs font-black text-slate-800 uppercase tracking-widest">Date Issued</p>
                        <p className="text-sm font-bold text-slate-600">{new Date(appt.Date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                        <button onClick={onClose} className="close-trigger mt-2 p-2 text-slate-300 hover:text-rose-500 transition-colors">
                            <MdClose size={20} />
                        </button>
                    </div>
                </div>

                <div className="p-6 md:p-8 space-y-5 flex-grow">
                    {/* --- PATIENT INFO --- */}
                    <div className="flex justify-between items-end pb-6 pt-2 border-b-2 border-slate-100/50 mx-2">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Patient Record</p>
                            </div>
                            <h3 className="text-3xl font-black text-slate-900 italic tracking-tighter leading-none">
                                {profile?.FirstName} <span className="text-emerald-600">{profile?.LastName}</span>
                            </h3>
                        </div>

                        <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">Subject Metrics</p>
                            <div className="flex items-center gap-4 justify-end">
                                <div className="flex flex-col items-end">
                                    <span className="text-xs font-black text-slate-400 uppercase leading-none">Age</span>
                                    <span className="text-lg font-bold text-slate-800 tabular-nums">{patientAge}</span>
                                </div>
                                <div className="h-8 w-[1px] bg-slate-200 rotate-12" />
                                <div className="flex flex-col items-end">
                                    <span className="text-xs font-black text-slate-400 uppercase leading-none">Gender</span>
                                    <span className="text-lg font-bold text-slate-800 uppercase">{profile?.Gender || 'M'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- DIAGNOSIS --- */}
                    <div className="relative py-4 px-2">
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-3">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] leading-none">Clinical Diagnosis</p>
                                <div className="h-[1px] flex-grow bg-emerald-100/50" />
                            </div>
                            <div className="flex items-baseline gap-3">
                                <span className="text-2xl font-serif text-slate-300 italic">Dx.</span>
                                <h2 className="text-3xl font-black text-slate-900 italic tracking-tighter uppercase leading-tight">
                                    {appt.FinalDiagnosis || "General Medical Evaluation"}
                                </h2>
                            </div>
                        </div>
                    </div>

                    {/* --- MEDICINES --- */}
                    <div className="space-y-10">
                        <div className="grid grid-cols-1 gap-12">
                            {appt.Medicines?.map((med, i) => (
                                <div key={i} className="relative px-2">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] leading-none">Prescription {i + 1}</p>
                                            <div className="h-[1px] flex-grow bg-emerald-100/50" />
                                            <p className="text-[11px] font-bold text-slate-400 tabular-nums">{med.StartDate} → {med.EndDate}</p>
                                        </div>

                                        <div className="flex items-baseline gap-3">
                                            <span className="text-2xl font-serif text-slate-300 italic">Rx.</span>
                                            <div className="flex-grow">
                                                <h3 className="text-3xl font-black text-slate-900 italic tracking-tighter uppercase leading-tight">{med.MedicineName}</h3>
                                                <div className="flex items-center gap-4 mt-2">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Dosage:</span>
                                                        <span className="text-sm font-bold text-slate-700 uppercase">{med.Dosage}</span>
                                                    </div>
                                                    <div className="w-[1px] h-3 bg-slate-200" />
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Freq:</span>
                                                        <span className="text-sm font-bold text-slate-700 uppercase">{med.Frequency}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        {med.Notes && (
                                            <div className="mt-4 pl-10">
                                                <p className="text-[12px] text-slate-500 italic font-medium leading-relaxed max-w-2xl">
                                                    <span className="text-slate-900 font-black not-italic text-[10px] uppercase mr-2 tracking-tighter">Notes:</span>
                                                    {med.Notes}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* --- FOOTER & SIGNATURE --- */}
                <div className="px-8 py-10 bg-white border-t border-slate-100 flex justify-between items-end mt-auto">
                    <div className="flex flex-col items-start gap-1">
                        <MdQrCode2 size={40} className="text-slate-300" />
                        <p className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">CuraAi Digital ID</p>
                    </div>

                    <div className="text-center w-64">
                        <div className="h-10 flex items-end justify-center italic font-serif text-2xl text-slate-900 border-b-2 border-slate-900 px-8 pb-1">
                            Dr. {appt.DoctorName}
                        </div>
                        <p className="text-[8px] font-black text-slate-900 uppercase tracking-widest mt-2">Authorized Signature</p>
                    </div>
                </div>

                {/* --- ACTION BAR --- */}
                <div className="action-bar p-5 bg-slate-900 rounded-b-3xl">
                    <button onClick={handleDownloadPDF} className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl hover:bg-emerald-400 transition-all">
                        Finalize & Save as PDF
                    </button>
                </div>
            </motion.div>
        </div>
    );
};
export default PatientDashboard;