import React, { useState, useMemo, useEffect } from 'react';
import { Clock, Plus, Trash2, ChevronLeft, ChevronRight, Ban, Calendar as CalendarIcon, X,Download, User, ExternalLink } from 'lucide-react';
import { useAuth } from "../../Context/UserContext";
import { useProviders } from "../../Context/ProviderContext";
import toast from 'react-hot-toast';
import html2pdf from 'html2pdf.js'

const DoctorSchedule = () => {
  const { user } = useAuth();
  const { scheduleData, fetchDoctorSchedule, addUnavailability, deleteUnavailability, deleteWeekly, addWeekly } = useProviders();

  const [activeTab, setActiveTab] = useState('calendar');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showOffForm, setShowOffForm] = useState(false);
  const [showWeeklyForm, setShowWeeklyForm] = useState(false);

  const [newOff, setNewOff] = useState({ date: '', reason: '', start: '00:00', end: '23:59' });
  const [newWeek, setNewWeek] = useState({ DayOfWeek: 'Monday', StartTime: '', EndTime: '', Status: 'Available' });

  // useEffect(() => {
  //   if (user?.DoctorID || user?.id) fetchDoctorSchedule(user.DoctorID || user.id);
  // }, [user, fetchDoctorSchedule]);

  useEffect(() => {
    const id = user?.DoctorID || user?.id;
    console.log("THE ID BEING SENT TO API:", id); // IS THIS '1'?
    if (id) fetchDoctorSchedule(id);
  }, [user, fetchDoctorSchedule]);


  const exportSchedule = () => {
    // Target the specific container for your schedule
    const element = document.getElementById('printable-schedule');
    
    const opt = {
      margin: 0.5, // Standardized margin in inches
      filename: `Schedule_${currentDate.getMonth() + 1}_${year}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 3, // High resolution for clear text on large A3 paper
        useCORS: true, 
        letterRendering: true,
        scrollY: 0,
        scrollX: 0,
        windowWidth: 1600 // Forces a wide view so columns don't squish
      },
      jsPDF: { 
        unit: 'in', 
        format: 'a3', // Matches your Patient History format
        orientation: 'landscape' 
      }
    };
  
    // Execute the export using the same flow as your report
    html2pdf().set(opt).from(element).save();
    
    toast.success("Schedule exported to PDF!");
  };
  const exportAvailability = () => {
    const element = document.getElementById('printable-availability');
    const opt = {
      margin: 10,
      filename: `Weekly_Availability.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };
    html2pdf().set(opt).from(element).save();
    toast.success("Availability exported!");
  };

  const handleAddWeekly = () => {
    if (!newWeek.StartTime || !newWeek.EndTime) return toast.error("Set both Start and End times");
    addWeekly(newWeek);
    setShowWeeklyForm(false);
  };
  const monthlyStats = useMemo(() => {
    const targetMonth = currentDate.getMonth() + 1;
    const targetYear = currentDate.getFullYear();

    const appts = scheduleData.appointments?.filter(a => {
      const d = new Date(a.DateOnly);
      return d.getMonth() + 1 === targetMonth && d.getFullYear() === targetYear;
    }) || [];

    const blocks = scheduleData.offDays?.filter(o => {
      const d = new Date(o.DateOnly);
      return d.getMonth() + 1 === targetMonth && d.getFullYear() === targetYear;
    }) || [];
    console.log("Check this:", scheduleData.offDays);

    return { appointments: appts.length, blocks: blocks.length };
  }, [scheduleData, currentDate]);

  const handleAddOff = () => {
    // 1. Check if the date is selected
    if (!newOff.date) return toast.error("Please select a date");

    // 2. Check if the date is already in the list
    const isAlreadyBlocked = scheduleData.offDays?.some(
      (day) => day.DateOnly === newOff.date
    );

    if (isAlreadyBlocked) {
      toast.error("You have already blocked this date!");
      return;
    }

    // 3. ACTUAL CALL TO CONTEXT (This was missing/commented out)
    addUnavailability(
      newOff.date,
      newOff.reason || "Not Available",
      newOff.start,
      newOff.end
    );

    // 4. Reset and Close
    setNewOff({
      date: '',
      reason: '',
      start: '00:00',
      end: '23:59'
    });
    setShowOffForm(false);
  };
  // --- CONFIGURATION FOR COLORS ---
  const config = {
    Scheduled: { color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", icon: "text-emerald-500" },
    Completed: { color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", icon: "text-blue-500" },
    Cancelled: { color: "text-rose-700", bg: "bg-rose-50", border: "border-rose-200", icon: "text-rose-500" }
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  return (
    <div className="space-y-6 pb-20 p-4 md:p-0 animate-in fade-in">
      {/* HEADER */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Schedule Dashboard</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Appointments & Managing Availability</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-2xl w-full md:w-auto">
          {['calendar', 'availability'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`flex-1 md:flex-none px-8 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}>
              {tab === 'availability' ? 'Manage Availability' : tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className={`${activeTab === 'calendar' ? 'lg:col-span-3' : 'lg:col-span-4'} w-full`}>

          {activeTab === 'calendar' && (
            <div id="printable-schedule" className="bg-white p-3 md:p-3 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-emerald-100/10 overflow-hidden">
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

              {/* Scrollable Grid Wrapper - Prevents Clashing */}
              <div className="overflow-x-auto pb-6 custom-scrollbar">
                <div className="grid grid-cols-7 gap-px bg-slate-200 rounded-[2rem] overflow-hidden border border-slate-200 min-w-[900px]">
                  {/* Day Headers */}
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                    <div key={d} className="bg-slate-50 py-4 text-center text-xs font-black text-slate-500 uppercase tracking-widest">{d}</div>
                  ))}

                  {/* Empty Days */}
                  {[...Array(firstDay)].map((_, i) => (
                    <div key={`empty-${i}`} className="bg-white min-h-[140px]" />
                  ))}

                  {/* Actual Days */}
                  {[...Array(daysInMonth)].map((_, i) => {
                    const dayNum = i + 1;
                    // This produces "2026-04-01" etc.
                    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

                    // Filter appointments
                    const dayAppts = (scheduleData.appointments?.filter(a => a.DateOnly === dateStr) || [])
                      .sort((a, b) => a.StartTime.localeCompare(b.StartTime));

                    // FIX: Ensure we are filtering offDays correctly by comparing the DateOnly string
                    const offSlots = (scheduleData.offDays?.filter(o => o.DateOnly === dateStr) || [])
                      .sort((a, b) => a.StartTime.localeCompare(b.StartTime));

                    // FIX: Precision check for Full Day Off (Handling 00:00:00 vs 00:00)
                    const isFullDayOff = offSlots.some(o =>
                      o.StartTime.startsWith("00:00") && (o.EndTime.startsWith("23:59") || o.EndTime.startsWith("00:00"))
                    );
                    return (
                      <div key={dayNum} className={`min-h-[160px] p-4 border-t border-l border-slate-100 transition-colors ${isFullDayOff ? 'bg-rose-50/50' : 'bg-white hover:bg-slate-50/80'}`}>
                        <div className="flex justify-between items-start mb-4">
                          <span className={`text-base font-black ${isFullDayOff ? 'text-rose-500' : 'text-slate-400'}`}>{dayNum}</span>
                          {isFullDayOff && (
                            <span className="text-[9px] font-black text-rose-600 bg-white border border-rose-100 px-2 py-1 rounded-lg uppercase shadow-sm">Emergency Off</span>
                          )}
                        </div>

                        <div className="space-y-2.5">
                          {/* Appointments */}
                          {dayAppts.map(appt => {
                            const style = config[appt.Status] || config.Scheduled;
                            return (
                              <div key={appt.AppointmentID} className={`group relative  rounded-xl border shadow-sm transition-all cursor-pointer hover:scale-[1.02] ${style.bg} ${style.border}`}>
                                <div className="flex items-center gap-2.5">
                                  <div className="min-w-0 flex-1">
                                  <p className={`text-[10px] font-black text-center leading-tight ${style.color} whitespace-normal break-words`}>
  {appt.FirstName} {appt.LastName}
</p>
                                    <div className={`flex items-center gap-1 mt-0.5 opacity-80 text-[10px] justify-center text-center font-bold ${style.color}`}>
                                      <Clock size={10} />
                                      <span>{appt.StartTime.substring(0, 5)}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {/* Emergency / Manual Blocks (Displaying these as requested) */}
                          {!isFullDayOff && offSlots.map(off => (
                            <div key={off.UnavailabilityID} className="p-2.5 rounded-xl border border-rose-200 bg-slate-50 flex flex-col gap-1 border-dashed">
                              <div className="flex items-center gap-1.5 text-rose-600 justify-center">
                                <Ban size={12} />
                                <span className="text-[10px] font-black uppercase">Blocked Time</span>
                              </div>
                              <p className="text-[9px] font-bold text-slate-500 text-center">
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



          {/* TAB 2: AVAILABILITY */}
          {activeTab === 'availability' && (
            <div id="printable-availability" className="space-y-8 animate-in slide-in-from-bottom-4 w-full max-w-full overflow-hidden">
              {/* WEEKLY TEMPLATE */}
              <div className="bg-white p-6 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
  <div>
    <h2 className="text-2xl md:text-3xl font-black text-slate-800">Weekly Template</h2>
    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">Recurring availability calendar</p>
  </div>
  <div className="flex gap-3 w-full sm:w-auto">
    <button
      onClick={exportAvailability}
      className="flex-1 sm:flex-none bg-slate-100 text-slate-600 px-6 py-3 rounded-2xl text-sm font-black uppercase flex items-center justify-center gap-2 hover:bg-slate-200 transition-all"
    >
      <Download size={18} /> Export PDF
    </button>
    <button
      onClick={() => setShowWeeklyForm(!showWeeklyForm)}
      className="flex-1 sm:flex-none bg-emerald-600 text-white px-8 py-3 rounded-2xl text-sm font-black uppercase flex items-center justify-center gap-2 shadow-lg shadow-emerald-100"
    >
      {showWeeklyForm ? <X size={18} /> : <Plus size={18} />} {showWeeklyForm ? 'Cancel' : 'Add Shift'}
    </button>
  </div>
</div>

                

                {showWeeklyForm && (
                  <div className="mb-10 p-6 md:p-8 bg-emerald-50/30 rounded-[2.5rem] border border-emerald-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-in zoom-in-95">
                    <select className="p-4 rounded-xl border shadow-sm font-bold text-base bg-white w-full" value={newWeek.DayOfWeek} onChange={e => setNewWeek({ ...newWeek, DayOfWeek: e.target.value })}>
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <div className="flex items-center gap-3 px-4 bg-white border rounded-xl shadow-sm">
                      <Clock size={18} className="text-emerald-500" />
                      <input type="time" className="w-full p-3 border-none font-bold text-base" value={newWeek.StartTime} onChange={e => setNewWeek({ ...newWeek, StartTime: e.target.value })} />
                    </div>
                    <div className="flex items-center gap-3 px-4 bg-white border rounded-xl shadow-sm">
                      <Clock size={18} className="text-emerald-500" />
                      <input type="time" className="w-full p-3 border-none font-bold text-base" value={newWeek.EndTime} onChange={e => setNewWeek({ ...newWeek, EndTime: e.target.value })} />
                    </div>
                    <button onClick={handleAddWeekly} className="bg-emerald-600 text-white rounded-xl font-black uppercase text-sm h-[58px]">Confirm Shift</button>
                  </div>
                )}

                {/* Logic stays same, grid classes changed for responsiveness */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => {
                    const shifts = scheduleData.weekly?.filter(w => w.DayOfWeek === day) || [];
                    return (
                      <div key={day} className="bg-slate-50 py-6 px-2 rounded-[2rem] border border-slate-100 min-h-[160px] flex flex-col">
                        <p className="text-lg font-black text-slate-500 uppercase mb-4 text-center tracking-wider">{day.substring(0, 3)}</p>
                        <div className="space-y-3 flex-1">
                          {shifts.map(s => (
                            <div key={s.AvailabilityID} className="bg-white flex justify-between items-center px-2 py-3 rounded-2xl border border-slate-100 shadow-sm group">
                              <p className="text-[14px] font-black text-slate-700">{s.StartTime.substring(0, 5)} - {s.EndTime.substring(0, 5)}</p>
                              <button onClick={() => deleteWeekly(s.AvailabilityID)} className="text-red-400 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          ))}
                          {shifts.length === 0 && <p className="text-sm text-slate-300 font-bold text-center mt-6 italic">Unset</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* COMBINED UNAVAILABILITY SECTION */}
              <div className="bg-white p-6 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 shadow-sm">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h2 className="text-2xl md:text-3xl font-black text-slate-800">Unavailability</h2>
                  <button
                    onClick={() => {
                      setShowOffForm(!showOffForm);
                      // Reset form when opening/closing
                      setNewOff({ date: '', reason: '', start: '', end: '' });
                    }}
                    className="w-full sm:w-auto bg-slate-800 text-white px-8 py-3 rounded-2xl text-sm font-black uppercase flex items-center justify-center gap-2"
                  >
                    {showOffForm ? <X size={18} /> : <Plus size={18} />} {showOffForm ? 'Cancel' : 'Block Date'}
                  </button>
                </div>

                {showOffForm && (
                  <div className="mb-8 p-6 md:p-8 bg-slate-50 rounded-[2.5rem] border border-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 animate-in slide-in-from-top-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase ml-2 text-slate-400">Date</label>
                      <input
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        className="p-4 rounded-xl border font-bold text-base w-full bg-white focus:ring-2 focus:ring-slate-200 outline-none"
                        value={newOff.date}
                        onChange={e => setNewOff({ ...newOff, date: e.target.value })}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase ml-2 text-slate-400">Reason</label>
                      <input
                        type="text"
                        placeholder="Personal, Conference..."
                        className="p-4 rounded-xl border font-bold text-base w-full bg-white focus:ring-2 focus:ring-slate-200 outline-none"
                        value={newOff.reason}
                        onChange={e => setNewOff({ ...newOff, reason: e.target.value })}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase ml-2 text-slate-400">Time Range</label>
                      <div className="flex gap-3">
                        <input type="time" className="p-4 rounded-xl border font-bold text-base w-full bg-white" value={newOff.start} onChange={e => setNewOff({ ...newOff, start: e.target.value })} />
                        <input type="time" className="p-4 rounded-xl border font-bold text-base w-full bg-white" value={newOff.end} onChange={e => setNewOff({ ...newOff, end: e.target.value })} />
                      </div>
                    </div>

                    <button
                      onClick={handleAddOff}
                      disabled={!newOff.date}
                      className="bg-slate-800 text-white rounded-xl font-black uppercase text-sm h-[58px] mt-auto disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700 transition-colors"
                    >
                      Add Block
                    </button>
                  </div>
                )}

                {/* The List of Blocked Days */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  {/* Check if scheduleData and offDays exist before mapping */}
                  {scheduleData?.offDays && scheduleData.offDays.length > 0 ? (
                    scheduleData.offDays.map(day => (
                      <div key={day.UnavailabilityID} className="flex items-center justify-between p-6 bg-white rounded-3xl border border-slate-100 shadow-sm hover:border-slate-200 transition-all">
                        <div className="flex items-center gap-5">
                          <div className="size-14 bg-red-50 rounded-2xl flex-shrink-0 flex items-center justify-center text-red-400">
                            <Ban size={24} />
                          </div>
                          <div className="min-w-0">
                            {/* Display the DateOnly string from your SQL query */}
                            <p className="text-xl font-black text-slate-800 truncate">{day.DateOnly}</p>
                            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">
                              {day.Reason || 'Not Available'} • {day.StartTime.substring(0, 5)} - {day.EndTime.substring(0, 5)}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteUnavailability(day.UnavailabilityID)}
                          className="p-3 bg-slate-50 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all flex-shrink-0"
                        >
                          <Trash2 size={24} />
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-12 opacity-40 italic font-bold text-base bg-slate-50/50 rounded-[2rem] border border-dashed border-slate-200">
                      No blocked dates found.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SIDEBAR ANALYTICS */}
        {activeTab === 'calendar' && (
   <div className="space-y-6">


     {/* Analytics Card */}
     <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-8 rounded-[3rem] border border-emerald-100 shadow-xl shadow-emerald-200/20">
     
       
       <div className="size-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6 border border-emerald-100">
         <CalendarIcon className="text-emerald-500" size={24} />
       </div>
       
       <h3 className="text-lg font-black mb-1 text-slate-700">Monthly Analytics</h3>
       <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest mb-6">
         {currentDate.toLocaleString('default', { month: 'long' })} Overview
       </p>

       <div className="space-y-4">
         <div className="flex justify-between border-b border-emerald-100/50 pb-3">
           <span className="text-[10px] font-black uppercase text-slate-400">Appointments</span>
           <span className="text-xl font-black text-emerald-600">{monthlyStats.appointments}</span>
         </div>
         <div className="flex justify-between border-b border-emerald-100/50 pb-3">
           <span className="text-[10px] font-black uppercase text-slate-400">Blocked Days</span>
           <span className="text-xl font-black text-rose-400">{monthlyStats.blocks}</span>
         </div>
         <div className="bg-white/60 p-5 rounded-3xl text-center backdrop-blur-md border border-white">
           <p className="text-xs font-bold italic text-slate-400">
             Stats for {currentDate.toLocaleString('default', { month: 'short' })} {year}
           </p>
         </div>
         <button 
  onClick={exportSchedule}
  className="w-full mb-4 bg-slate-800 text-white p-4 rounded-3xl flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest hover:bg-slate-700 transition-all shadow-lg"
>
  <Download size={18} /> Export Monthly Schedule
</button>
       </div>
     </div>

     {/* Professional Status Legend */}
     <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
       <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Status Key</p>
       <div className="space-y-3">
         {[
           { label: 'Upcoming', color: 'bg-emerald-500', desc: 'Scheduled sessions' },
           { label: 'Completed', color: 'bg-blue-500', desc: 'Finished appointments' },
           { label: 'Cancelled', color: 'bg-rose-500', desc: 'Patient/Doctor voids' }
         ].map((item) => (
           <div key={item.label} className="flex items-center gap-4 p-2 hover:bg-slate-50 rounded-2xl transition-colors">
             <div className={`size-2.5 ${item.color} rounded-full shadow-sm ring-4 ring-white`} />
             <div>
               <p className="text-[13px] font-black text-slate-700 uppercase leading-none">{item.label}</p>
               <p className="text-[11px] font-bold text-slate-400 mt-1">{item.desc}</p>
             </div>
           </div>
         ))}
       </div>
     </div>
   </div>
 )}
      </div>
    </div>
  );
};

export default DoctorSchedule;