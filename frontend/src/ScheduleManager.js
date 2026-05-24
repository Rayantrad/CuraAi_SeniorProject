import React, { useState, useEffect, useMemo } from 'react';
import { useAdmin } from '../../Context/AdminContext';
import { 
    ChevronLeft, ChevronRight, Clock, Ban, Calendar as CalendarIcon, 
    User, Search, Loader2, Printer, Download, Plus, X, Trash2 
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import html2pdf from 'html2pdf.js'; // Install this: npm install html2pdf.js

const ScheduleManagement = () => {
    const { allDoctors, fetchDoctorSchedule, selectedDoctorSchedule, scheduleLoading } = useAdmin();
    
    const [selectedDrId, setSelectedDrId] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('calendar'); // 'calendar' or 'availability'
    const [currentDate, setCurrentDate] = useState(new Date());

    // Filter doctors for the searchable dropdown
    const filteredDoctors = useMemo(() => {
        return allDoctors.filter(dr => 
            `${dr.FirstName} ${dr.LastName} ${dr.Specialization}`.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [allDoctors, searchTerm]);

    useEffect(() => {
        if (selectedDrId) fetchDoctorSchedule(selectedDrId);
    }, [selectedDrId, currentDate.getMonth()]);

    const exportToPDF = () => {
        const element = document.getElementById('printable-content');
        const opt = {
            margin: 0.5,
            filename: `Doctor_Schedule_${selectedDrId}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(element).save();
    };

    return (
        <div className="min-h-screen bg-slate-50/50 p-4 lg:p-8">
            <Toaster position="top-center" />

            {/* HEADER */}
            <header className="flex flex-col lg:flex-row justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-4xl font-black text-slate-900">Schedule <span className="text-slate-400">Master</span></h1>
                </div>
                <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-slate-200 w-fit">
                    {['calendar', 'availability'].map(tab => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-2 rounded-xl text-sm font-bold capitalize transition-all ${activeTab === tab ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </header>

            {/* SEARCHABLE SELECTION BAR */}
            <div className="bg-white p-6 rounded-[30px] border border-slate-200 shadow-sm mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search by name or specialization..." 
                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select 
                        value={selectedDrId}
                        onChange={(e) => setSelectedDrId(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-900 text-white border-none rounded-xl font-bold cursor-pointer outline-none"
                    >
                        <option value="">Choose from {filteredDoctors.length} results...</option>
                        {filteredDoctors.map(dr => (
                            <option key={dr.DoctorID} value={dr.DoctorID}>
                                Dr. {dr.FirstName} {dr.LastName} — {dr.Specialization}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            {!selectedDrId ? (
                <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-slate-200">
                    <User className="mx-auto text-slate-200 mb-4" size={60} />
                    <p className="text-slate-400 font-bold">Please select a doctor to load the operational roster.</p>
                </div>
            ) : scheduleLoading ? (
                <div className="text-center py-20"><Loader2 className="animate-spin mx-auto text-emerald-500" size={40} /></div>
            ) : (
                <div id="printable-content" className="space-y-6">
                    {activeTab === 'calendar' ? (
                        <CalendarView 
                            data={selectedDoctorSchedule} 
                            currentDate={currentDate} 
                            setCurrentDate={setCurrentDate} 
                        />
                    ) : (
                        <AvailabilityTemplate 
                            data={selectedDoctorSchedule} 
                            onExport={exportToPDF}
                        />
                    )}
                </div>
            )}
        </div>
    );
};

// Sub-Component for Weekly Shifts
const AvailabilityTemplate = ({ data, onExport }) => (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-black">Weekly Availability Template</h2>
            <button onClick={onExport} className="flex items-center gap-2 bg-slate-100 px-5 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition-all">
                <Download size={18} /> Download PDF
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                <div key={day} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 min-h-[150px]">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 text-center">{day.substring(0,3)}</p>
                    <div className="space-y-2">
                        {data.weekly?.filter(w => w.DayOfWeek === day).map((shift, idx) => (
                            <div key={idx} className="bg-white p-2 rounded-lg border text-center shadow-sm">
                                <span className="text-xs font-bold text-slate-700">{shift.StartTime.substring(0,5)} - {shift.EndTime.substring(0,5)}</span>
                            </div>
                        ))}
                        {!data.weekly?.some(w => w.DayOfWeek === day) && <p className="text-[10px] text-center text-slate-300 italic mt-4">No Shifts</p>}
                    </div>
                </div>
            ))}
        </div>
    </div>
);

// (The CalendarView logic remains similar to your existing code but uses data.appointments and data.offDays)
const CalendarView = ({ data, currentDate, setCurrentDate }) => {
    // ... insert your calendar grid logic here, matching data.appointments ...
    return (
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100">
             {/* Use your existing calendar grid code here */}
             <p className="text-sm font-bold text-slate-400">Monthly Roster View - Showing {data.appointments?.length || 0} Appointments</p>
        </div>
    );
};

export default ScheduleManagement;