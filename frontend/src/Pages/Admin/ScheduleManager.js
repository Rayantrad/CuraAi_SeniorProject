import React, { useState, useEffect, useRef } from 'react';
import { useAdmin } from '../../Context/AdminContext'; // Adjust path
import { ChevronDown, ChevronLeft, ChevronRight, Clock, Ban, Search, Download, Calendar as CalIcon, User } from 'lucide-react';
import html2pdf from 'html2pdf.js';

const ScheduleManager = () => {
  const { allDoctors, selectedDoctorSchedule, fetchDoctorSchedule, scheduleLoading } = useAdmin();

  // Date State
  const [currentDate, setCurrentDate] = useState(new Date());
  // Change this line:
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const toggleDropdown = (e) => {
    e.stopPropagation();
    setShowDropdown(!showDropdown);
  };


  const hasInteracted = useRef(false); // Track if user manually cleared

  // 1. Auto-select only on initial load
  useEffect(() => {
    if (allDoctors.length > 0 && selectedDoctorId === "" && !hasInteracted.current) {
      const firstDoc = allDoctors[0];
      setSelectedDoctorId(firstDoc.DoctorID);
      setSearchTerm(`Dr. ${firstDoc.FirstName} ${firstDoc.LastName}`);
      fetchDoctorSchedule(firstDoc.DoctorID);
    }
  }, [allDoctors, selectedDoctorId, fetchDoctorSchedule]);

  // 2. The Reset Function for the "X" button
  const handleClear = () => {
    hasInteracted.current = true; // Mark that user wants it empty
    setSearchTerm("");
    setSelectedDoctorId("");
    setShowDropdown(false);
    // Optional: if your context has a clear function, call it here
  };
  // PDF Export Function
  const handleDownloadPDF = () => {
    // Target the container that holds BOTH sidebar and calendar
    const element = document.getElementById('full-report');

    const opt = {
      margin: 0.5,
      filename: `Schedule_${searchTerm || 'Export'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      // Use A3 Landscape so the sidebar and calendar have room to sit next to each other
      jsPDF: { unit: 'in', format: 'a3', orientation: 'landscape' }
    };
    html2pdf().set(opt).from(element).save();
  };



  // Filter doctors based on search
  const filteredDoctors = allDoctors.filter(doc =>
    `${doc.FirstName} ${doc.LastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );


  const handleDoctorSelect = (id) => {
    setSelectedDoctorId(id);
    fetchDoctorSchedule(id);
  };

  // Appointment Status Styles
  const config = {
    Scheduled: { bg: 'bg-emerald-50', border: 'border-emerald-100', color: 'text-emerald-700' },
    Completed: { bg: 'bg-blue-50', border: 'border-blue-100', color: 'text-blue-700' },
    Pending: { bg: 'bg-amber-50', border: 'border-amber-100', color: 'text-amber-700' },
  };

  return (
    <div className=" mx-auto space-y-6 min-h-screen">
      <div className="space-y-3 mb-10">
        {/* Top Label with Accent Line */}
        <div className="flex items-center gap-2">
          <span className="h-1 w-14 bg-emerald-500 rounded-full"></span>
          <span className="text-emerald-600 font-black text-xs uppercase tracking-[0.3em]">
            Schedule Overview
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="text-5xl font-black tracking-tight text-slate-900 ">
          Doctor <span className="text-slate-400 font-light ">Schedules</span>
        </h1>

        {/* Subtext Description */}
        <p className="text-slate-500 font-medium text-sm">
          Display medical shifts, track appointment density, and export professional staff timetables.
        </p>
      </div>
      {/* Header & Filter Section */}
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">



        <div className="relative w-full md:w-96">
          <div className="relative w-72 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />

            <input
              type="text"
              value={searchTerm}
              onFocus={(e) => {
                setShowDropdown(true);
                e.target.select(); // Highlight text instead of deleting
              }}
              onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowDropdown(true);
                if (e.target.value === "") setSelectedDoctorId("");
              }}
              placeholder="Select or Search Doctor..."
              className="w-full pl-12 pr-12 py-3.5 bg-white rounded-2xl border border-slate-200 focus:ring-4 focus:ring-emerald-500/10 outline-none transition-all font-bold text-slate-700 shadow-sm cursor-pointer"
            />

            {/* The X button: Fixed to trigger handleClear */}
            {searchTerm && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-10 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500 transition-colors z-10"
              >
                <span className="text-xl font-bold">×</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleDropdown}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 transition-colors"
            >
              <ChevronDown size={18} className={`transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* Dropdown Results */}
          {showDropdown && filteredDoctors.length > 0 && (
            <div className="absolute top-full left-0 z-50 w-full mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl max-h-60 overflow-y-auto">
              {filteredDoctors.map(doc => (
                <div
                  key={doc.DoctorID}
                  onMouseDown={() => {
                    handleDoctorSelect(doc.DoctorID);
                    setSearchTerm(`Dr. ${doc.FirstName} ${doc.LastName}`);
                    setShowDropdown(false);
                  }}
                  className="p-3 hover:bg-slate-50 cursor-pointer flex items-center gap-3 border-b border-slate-50 last:border-0"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-xs">
                    {doc.FirstName[0]}
                  </div>
                  <span className="font-semibold text-slate-700">Dr. {doc.FirstName} {doc.LastName}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={handleDownloadPDF}
          disabled={!selectedDoctorId}

          className="flex items-center gap-2 bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download size={18} /> Export PDF
        </button>

      </div>
      {/* Everything inside this DIV will be in your PDF */}
      <div id="full-report" className="bg-white p-8 rounded-[2.5rem] border border-slate-100">

        {/* PDF Header: Hidden on screen, shows only in PDF */}
        <div className="hidden print:block mb-8 border-b pb-4">
          <h1 className="text-4xl font-black text-slate-900">Medical Schedule Report</h1>
          <p className="text-xl text-slate-500 font-bold">Doctor: {searchTerm}</p>
          <p className="text-slate-400">{currentDate.toLocaleString('default', { month: 'long' })} {year}</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* Left Sidebar: Weekly Availability */}
          {/* Left Side: Regular Hours (Included in PDF now) */}
          <div className="lg:col-span-1 space-y-6">
          <div>
      <span className="px-3 py-1 rounded-full bg-emerald-50 text-[9px] font-black uppercase tracking-[0.15em] text-emerald-600 border border-emerald-100">
        Active Timetable
      </span>
      {/*  This renders the Doctor's name flawlessly inside the calendar column */}
      <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-2">
        {searchTerm}
      </h2>
    </div>
            

            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
              <h3 className="text-lg font-black text-slate-800 mb-4 flex items-center gap-2">
                <Clock className="text-emerald-500" size={20} /> Regular Hours
              </h3>
              <div className="space-y-3">
                {!selectedDoctorId ? (
                  /* Empty state for sidebar when no doctor is selected */
                  <div className="py-8 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl">
                    <Clock size={24} className="text-slate-200 mb-2" />
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">Select a doctor</p>
                  </div>
                ) : selectedDoctorSchedule?.weekly?.length > 0 ? (
                  /* Actual weekly slots */
                  selectedDoctorSchedule.weekly.map((slot, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-emerald-100 transition-colors"
                    >
                      <span className="font-bold text-slate-600 text-sm">{slot.DayOfWeek}</span>
                      <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                        {slot.StartTime.substring(0, 5)} - {slot.EndTime.substring(0, 5)}
                      </span>
                    </div>
                  ))
                ) : (
                  /* Case where doctor is selected but has no hours set */
                  <p className="text-sm text-slate-400 italic text-center py-4 bg-slate-50 rounded-xl">
                    No hours set
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Content: Calendar */}
          <div className="lg:col-span-3">

            
            {!selectedDoctorId ? (
              /* THE EMPTY STATE PLACEHOLDER */
              <div className="flex flex-col items-center justify-center py-32 border-4 border-dashed border-slate-100 rounded-[40px]">
                <div className="bg-slate-50 p-8 rounded-full mb-6 text-slate-200">
                  <CalIcon size={64} strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-black text-slate-400">No Practitioner Selected</h2>
                <p className="text-slate-400 font-medium max-w-xs text-center mt-2">
                  Please search and select a doctor above to view their monthly availability and appointments.
                </p>
              </div>
            ) : (
              <div id="printable-schedule" className="bg-white p-4 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-emerald-100/10 overflow-hidden">

                {/* Month Navigation */}
                <div className="flex justify-between items-center mb-8 px-4">
                  <h2 className="text-xl md:text-2xl font-black text-slate-800 uppercase tracking-tighter">
                    {currentDate.toLocaleString('default', { month: 'long' })} {year}
                  </h2>
                  <div className="flex gap-3">
                    <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="p-3 border border-slate-100 rounded-full hover:bg-slate-50 text-slate-400">
                      <ChevronLeft size={22} />
                    </button>
                    <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="p-3 border border-slate-100 rounded-full hover:bg-slate-50 text-slate-400">
                      <ChevronRight size={22} />
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto pb-6">
                  <div className="grid grid-cols-7 gap-px bg-slate-200 rounded-[2rem] overflow-hidden border border-slate-200 min-w-[800px]">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                      <div key={d} className="bg-slate-50 py-4 text-center text-xs font-black text-slate-500 uppercase tracking-widest">{d}</div>
                    ))}

                    {[...Array(firstDay)].map((_, i) => (
                      <div key={`empty-${i}`} className="bg-white min-h-[120px]" />
                    ))}

                    {[...Array(daysInMonth)].map((_, i) => {
                      const dayNum = i + 1;
                      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

                      const dayAppts = (selectedDoctorSchedule.appointments?.filter(a => a.DateOnly === dateStr) || [])
                        .sort((a, b) => a.StartTime.localeCompare(b.StartTime));

                      const offSlots = (selectedDoctorSchedule.offDays?.filter(o => o.DateOnly === dateStr) || []);

                      const isFullDayOff = offSlots.some(o =>
                        o.StartTime.startsWith("00:00") && (o.EndTime.startsWith("23:59") || o.EndTime.startsWith("00:00"))
                      );

                      return (
                        <div key={dayNum} className={`min-h-[140px] p-3 border-t border-l border-slate-100 transition-colors ${isFullDayOff ? 'bg-rose-50/50' : 'bg-white'}`}>
                          <div className="flex justify-between items-start mb-2">
                            <span className={`text-sm font-black ${isFullDayOff ? 'text-rose-500' : 'text-slate-400'}`}>{dayNum}</span>
                          </div>

                          <div className="space-y-2">
                            {dayAppts.map(appt => {
                              const style = config[appt.Status] || config.Scheduled;
                              return (
                                <div key={appt.AppointmentID} className={`p-2 rounded-xl border shadow-sm ${style.bg} ${style.border}`}>
                                  <p className={`text-[10px] font-black leading-tight ${style.color}`}>
                                    {appt.FirstName} {appt.LastName}
                                  </p>
                                  <div className={`flex items-center gap-1 mt-0.5 opacity-80 text-[9px] font-bold ${style.color}`}>
                                    <Clock size={8} />
                                    <span>{appt.StartTime.substring(0, 5)}</span>
                                  </div>
                                </div>
                              );
                            })}

                            {!isFullDayOff && offSlots.map(off => (
                              <div key={off.UnavailabilityID} className="p-2 rounded-xl border border-rose-200 bg-rose-50/30 flex flex-col border-dashed">
                                <span className="text-[9px] font-black text-rose-600 uppercase">Blocked</span>
                                <p className="text-[8px] font-bold text-slate-500">
                                  {off.StartTime.substring(0, 5)} - {off.EndTime.substring(0, 5)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScheduleManager;