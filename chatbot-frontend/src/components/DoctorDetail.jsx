import React from 'react';
import { 
  FaStar, FaStethoscope, FaMapMarkerAlt, FaUser, FaGlobe, FaCalendarAlt, 
  FaInfoCircle, FaSchool, FaBriefcase, FaShieldAlt, FaPhone, FaEnvelope, 
  FaMoneyBillWave, FaTimes 
} from 'react-icons/fa';

const DoctorDetail= ({ doctor, onClose }) => {
  // Graceful fallback state handling if doctor details haven't fully synced
  if (!doctor) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-md z-[999]">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 font-bold animate-pulse tracking-widest uppercase text-xs">
          Loading Preview data...
        </p>
      </div>
    );
  }
  

  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  // Fallback for avatar mapping 
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name || 'Specialist')}&background=111816&color=34d399&bold=true`;
  const doctorPhoto = doctor.image ? doctor.image : avatarUrl;

  // ----------------------------------------------------------------
  // 🛠️ FRONTEND NORMALIZATION LAYER (Fixes the missing/disappearing slots)
  // ----------------------------------------------------------------
  const getSlotsForDay = (dayName) => {
    if (!doctor.availability) return [];
  
    const checkMatch = (s) => {
      if (!s || !s.day) return false;
      const cleanDay = s.day.toLowerCase().trim();
      const cleanTarget = dayName.toLowerCase().trim();
      // Matches if both are equal OR if cleanDay is a 3-letter prefix of cleanTarget
      return cleanDay === cleanTarget || cleanTarget.startsWith(cleanDay);
    };
  
    if (Array.isArray(doctor.availability)) {
      return doctor.availability.filter(checkMatch);
    }
  
    if (typeof doctor.availability === 'string') {
      try {
        const parsed = JSON.parse(doctor.availability);
        if (Array.isArray(parsed)) {
          return parsed.filter(checkMatch);
        }
      } catch (e) {}
    }
  
    return [];
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-[999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      
      {/* Structural Modal Content Wrapper */}
      <div className="relative bg-slate-50 dark:bg-[#112116] w-full max-w-7xl rounded-[2.5rem] shadow-2xl overflow-y-auto max-h-[92vh] p-6 sm:p-10 border border-slate-200 dark:border-slate-800 font-display">
        
        {/* Absolute Floating Close Trigger */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-3 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-400 hover:scale-105 transition-all shadow-sm group z-10"
        >
          <FaTimes size={18} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>

        {/* 2-Column Desktop Grid System Matching Main View */}
        <div className="flex flex-col xl:flex-row gap-6 sm:gap-8 mt-4">

          {/* LEFT SIDE: MAIN CORE DATA */}
          <div className="flex-1 flex flex-col gap-6">

            {/* Profile Detail Segment */}
            <section className="rounded-[2rem] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-4 sm:p-8 shadow-sm">
              <div className="flex flex-col md:flex-row gap-8 lg:gap-10">

                {/* LEFT: IMAGE & BADGE SECTION */}
                <div className="shrink-0 mx-auto md:mx-0 flex flex-col items-center">
                  <div className="p-1 rounded-[2.5rem] bg-gradient-to-tr from-emerald-500/20 to-transparent">
                    <img
                      src={doctorPhoto}
                      className="w-40 h-40 sm:w-52 sm:h-52 md:w-56 md:h-56 lg:w-64 lg:h-64 rounded-[2.2rem] object-cover border-4 border-white dark:border-slate-800 shadow-2xl"
                      alt={doctor.name || "Doctor"}
                    />
                  </div>
                  <div className="mt-4">
                    <div className="bg-emerald-500/10 backdrop-blur-md text-emerald-600 dark:text-emerald-400 text-[10px] font-black px-4 py-2 rounded-full flex items-center gap-2 border border-emerald-500/20 uppercase tracking-widest shadow-sm">
                      <FaShieldAlt className="animate-pulse" />
                      Verified Specialist
                    </div>
                  </div>
                </div>

                {/* RIGHT: TEXT INFORMATION */}
                <div className="flex-1 flex flex-col py-2">
                  <div className="text-center md:text-left">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                      {doctor.name}
                    </h1>
                    
                    <div className="flex items-center justify-center md:justify-start gap-3 mt-4">
                      <div className="group relative flex items-center gap-2.5 px-4 py-2 rounded-xl bg-emerald-500/5 border border-emerald-500/20 dark:bg-emerald-500/10 transition-all cursor-default">
                        <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-emerald-500 shadow-md text-white">
                          <FaStethoscope className="text-[12px] animate-pulse" />
                        </div>
                        <div className="flex flex-col items-start leading-none">
                          <span className="text-[9px] font-black text-emerald-600/60 dark:text-emerald-400/80 uppercase tracking-[0.15em]">
                            Expertise
                          </span>
                          <p className="text-emerald-600 dark:text-emerald-400 font-black text-xs sm:text-sm uppercase tracking-wider">
                            {doctor.specialty} Specialist
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Responsive Info Grid Block */}
                  <div className="mt-10 grid grid-cols-1 xs:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-6 text-left">
                    
                    {/* Experience Unit */}
                    <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Experience</span>
                      <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                        <FaBriefcase className="text-emerald-500 text-xs" />
                        <span className="text-sm sm:text-base">{doctor.experience || 0} Years</span>
                      </div>
                    </div>

                    {/* General Aggregate Rating */}
                    <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Feedback</span>
                      <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                        <FaStar className="text-yellow-500 text-xs" />
                        <span className="text-sm sm:text-base">
                          {doctor.rating || '0.0'} <small className="text-slate-400 font-medium">({doctor.totalReviews || doctor.reviews || 0})</small>
                        </span>
                      </div>
                    </div>

                    {/* Gender Mapping */}
                    <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gender</span>
                      <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                        <span className="w-5 h-5 rounded-md bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
                          <FaUser className="text-indigo-500 text-[10px]" />
                        </span>
                        <span className="text-sm sm:text-base capitalize">{doctor.gender || 'Not Specified'}</span>
                      </div>
                    </div>

                    {/* Rate Unit */}
                    <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Consultation</span>
                      <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                        <FaMoneyBillWave className="text-emerald-500 text-xs" />
                        <span className="text-sm sm:text-base">${doctor.fee || 0}</span>
                      </div>
                    </div>

                    {/* Primary Phone Parsing */}
                    <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone</span>
                      <div className="flex flex-col gap-1 mt-1">
                        {Array.isArray(doctor.phone) ? (
                          doctor.phone.map((num, i) => (
                            <span key={i} className="flex items-center gap-2 text-slate-900 dark:text-white font-black text-[11px] sm:text-xs">
                              <FaPhone className="text-blue-400 text-[10px]" /> {num.trim()}
                            </span>
                          ))
                        ) : typeof doctor.phone === 'string' ? (
                          doctor.phone.split(',').map((num, i) => (
                            <span key={i} className="flex items-center gap-2 text-slate-900 dark:text-white font-black text-[11px] sm:text-xs">
                              <FaPhone className="text-blue-400 text-[10px]" /> {num.trim()}
                            </span>
                          ))
                        ) : (
                          <span className="flex items-center gap-2 text-slate-900 dark:text-white font-black text-[11px] sm:text-xs">
                            <FaPhone className="text-blue-400 text-[10px]" /> N/A
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Email Node Block */}
                    <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4 lg:col-span-2">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email Address</span>
                      <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black mt-1">
                        <FaEnvelope className="text-emerald-500 text-[10px] shrink-0" />
                        <span className="text-[11px] sm:text-xs break-all">{doctor.email || 'N/A'}</span>
                      </div>
                    </div>

                    {/* Visual Geographic Address Placement */}
                    <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4 xs:col-span-2 lg:col-span-2">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</span>
                      <div className="flex items-start gap-2 text-slate-900 dark:text-white font-black mt-1">
                        <FaMapMarkerAlt className="text-blue-500 text-xs mt-1 shrink-0" />
                        <span className="text-[11px] sm:text-xs leading-relaxed break-words">{doctor.address || 'No office address declared.'}</span>
                      </div>
                    </div>

                    {/* Languages Node */}
                    <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Languages</span>
                      <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                        <span className="w-5 h-5 rounded-md bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
                          <FaGlobe className="text-violet-500 text-[10px]" />
                        </span>
                        <span className="text-sm sm:text-base">{doctor.language || 'English'}</span>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </section>

            {/* Split Bio & Credentials Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="font-bold mb-3 flex items-center gap-2 dark:text-white uppercase text-xs tracking-widest text-emerald-500"><FaInfoCircle /> Professional Bio</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{doctor.description || 'No specialized bio summary updated yet.'}</p>
              </div>
              
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <h3 className="font-bold mb-3 flex items-center gap-2 dark:text-white uppercase text-xs tracking-widest text-emerald-500"><FaSchool /> Academic Credentials</h3>
                <ul className="space-y-3">
                  {Array.isArray(doctor.universities) ? (
                    doctor.universities.map((uni, i) => (
                      <li key={i} className="text-sm border-l-4 border-emerald-500/30 pl-3 py-1 bg-slate-50 dark:bg-slate-800/50 rounded-r-lg">
                        <p className="font-bold dark:text-white">{uni.trim()}</p>
                      </li>
                    ))
                  ) : typeof doctor.universities === 'string' ? (
                    doctor.universities.split(',').map((uni, i) => (
                      <li key={i} className="text-sm border-l-4 border-emerald-500/30 pl-3 py-1 bg-slate-50 dark:bg-slate-800/50 rounded-r-lg">
                        <p className="font-bold dark:text-white">{uni.trim()}</p>
                      </li>
                    ))
                  ) : (
                    <li className="text-xs text-slate-400 italic">Credentials pending verification</li>
                  )}
                </ul>
              </div>
            </div>

            {/* STATIC READ-ONLY FEEDBACK LIST SECTION */}
            <section className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
              <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-2xl font-black dark:text-white tracking-tight">Patient Feedback</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Verified Clinical Experiences</p>
                </div>
              </div>

              <div className="space-y-6">
                {Array.isArray(doctor.reviews) && doctor.reviews.length > 0 ? (
                  doctor.reviews.map((rev, i) => {
                    const patientName = rev.patientName || (rev.patientFirstName ? `${rev.patientFirstName} ${rev.patientLastName || ''}` : "Verified Patient");
                    return (
                      <div key={rev.ReviewID || i} className="group bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-transparent">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-slate-800 shadow-sm flex items-center justify-center bg-white">
                              <img
                                src={rev.ProfilePhoto || rev.patientPhoto
                                  ? `http://localhost:5000${rev.ProfilePhoto || rev.patientPhoto}`
                                  : `https://ui-avatars.com/api/?name=${encodeURIComponent(patientName)}&background=ffffff&color=10b981&bold=true`
                                }
                                alt={patientName}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex flex-col">
                              <span className="font-bold dark:text-white text-sm leading-none mb-1">
                                {patientName}
                              </span>
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                                <FaCalendarAlt className="text-[9px]" />
                                <span>{rev.ReviewDate || rev.date ? new Date(rev.ReviewDate || rev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex text-yellow-500 text-xs bg-white dark:bg-slate-900 px-3 py-1 rounded-full shadow-sm border border-slate-100 dark:border-slate-800">
                            {[...Array(5)].map((_, star) => (
                              <FaStar key={star} className={star < (rev.Rating || rev.rating || 5) ? "text-yellow-500" : "text-slate-200 dark:text-slate-700"} />
                            ))}
                          </div>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 text-sm italic leading-relaxed pl-1">"{rev.Comment || rev.comment || 'No description provided.'}"</p>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-10 opacity-40">
                    <FaInfoCircle className="mx-auto text-3xl mb-2 dark:text-white" />
                    <p className="text-sm font-bold uppercase tracking-widest dark:text-white">No reviews found for this specialist declaration</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT SIDE: CALENDAR LIVE AVAILABILITY DISPLAY */}
          <aside className="w-full xl:max-w-[290px] xl:min-w-[280px]">
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              
              <div className="p-7 border-b border-slate-50 dark:border-slate-800/50">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-slate-900 dark:text-white font-black text-base tracking-tight">Schedule</h2>
                    <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-[0.15em] mt-0.5">Availability Config</p>
                  </div>
                  <div className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700">
                    <FaCalendarAlt className="text-slate-400 text-sm" />
                  </div>
                </div>
              </div>

              {/* Read-Only Interactive Free slots Grid Mapping */}
              <div className="p-7">
                <div className="space-y-8 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {weekDays.map((day) => {
                    // 🚀 Calling our dynamic normalization layer
                    const slots = getSlotsForDay(day);
                    const hasSlots = slots.length > 0;

                    return (
                      <div key={day} className="relative">
                        <div className="flex items-center gap-4 mb-4">
                          <span className="text-[10px] font-black text-slate-900 dark:text-slate-200 uppercase tracking-[0.2em]">{day}</span>
                          <div className="h-[1px] flex-1 bg-gradient-to-r from-slate-100 to-transparent dark:from-slate-800"></div>
                        </div>

                        {hasSlots ? (
  <div className="flex flex-col gap-2">
    {slots.map((slot, i) => {
      // 1. Safe parsing of case-insensitive status definitions
      const currentStatus = slot.status || slot.Status;
      const isAvailable = currentStatus === 'Available';
      
      // 2. Safe extraction of time markers
      const rawStart = slot.startTime || slot.StartTime;
      const rawEnd = slot.endTime || slot.EndTime;
      
      const formattedStart = typeof rawStart === 'string' ? rawStart.substring(0, 5) : '00:00';
      const formattedEnd = typeof rawEnd === 'string' ? rawEnd.substring(0, 5) : '00:00';
      
      return (
        <div
          key={slot.availabilityId || slot.AvailabilityID || i}
          className={`flex items-center justify-between px-4 py-3 rounded-2xl border transition-all ${
            isAvailable
              ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-sm'
              : 'bg-slate-50/50 dark:bg-slate-800/20 border-transparent opacity-40'
          }`}
        >
          <div className="flex items-center gap-3 justify-center w-full">
            <div className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
            <span className="text-[12px] font-bold text-slate-700 dark:text-slate-300 tracking-tight">
              {formattedStart}
              <span className="mx-2 text-slate-300 dark:text-slate-600 font-medium">—</span>
              {formattedEnd}
            </span>
          </div>
        </div>
      );
    })}
  </div>
) : (
  <div className="py-3 px-4 rounded-2xl border border-dashed border-slate-100 dark:border-slate-800 flex items-center justify-center">
    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic opacity-50">No Slots Configured</p>
  </div>
)}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
                  <span className="inline-block px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl text-[11px] font-bold uppercase tracking-wider w-full">
                    Profile Preview Mode
                  </span>
                </div>
              </div>

            </div>
          </aside>
        </div>

      </div>
    </div>
  );
};

export default DoctorDetail;