import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProviders } from '../../Context/ProviderContext';
import toast from 'react-hot-toast';
import {
  FaStar, FaStethoscope, FaMapMarkerAlt, FaUser, FaGlobe, FaCalendarAlt, FaChevronRight,
  FaInfoCircle, FaSchool, FaBriefcase, FaShieldAlt,
  FaPhone, FaEnvelope, FaMoneyBillWave,

} from 'react-icons/fa';
import { useAuth } from "../../Context/UserContext";
import {MdClose} from "react-icons/md"


const DoctorDetail = () => {


  const { id } = useParams();
  const { selectedDoctor, fetchDoctorDetails, loading, submitReview,
    checkReviewEligibility } = useProviders();
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const { isAuth, user } = useAuth();
  const isLoggedIn = isAuth;

  useEffect(() => {
    if (id) fetchDoctorDetails(id);
  }, [id, fetchDoctorDetails]);

  if (loading || !selectedDoctor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background-light dark:bg-background-dark">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-bold animate-pulse tracking-widest uppercase text-xs">
          Syncing Specialist Profile...
        </p>
      </div>
    );
  }

  const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  return (
    <div className="min-h-screendark:bg-[#112116]  font-display">
      <div className="max-w-8xl mx-auto flex flex-col xl:flex-row gap-6 sm:gap-8">

        {/* LEFT SIDE */}
        <div className="flex-1 flex flex-col gap-6">

          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 mb-2  ">
            <Link to="/doctors" className="hover:text-primary transition-colors">
              Doctors
            </Link>
            <FaChevronRight className="text-[10px]" />
            <span>{selectedDoctor.specialty}</span>
            <FaChevronRight className="text-[10px]" />
            <span className="text-slate-900 dark:text-white font-medium">
              {selectedDoctor.name}
            </span>
          </nav>

          {/* Profile Card */}
          <section className="rounded-[2rem] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-4 sm:p-8 shadow-sm transition-all hover:shadow-md">
            <div className="flex flex-col md:flex-row gap-8 lg:gap-10">

              {/* LEFT: IMAGE & BADGE */}
              <div className="shrink-0 mx-auto md:mx-0 flex flex-col items-center">
                <div className="p-1 rounded-[2.5rem] bg-gradient-to-tr from-primary/20 to-transparent">
                  <img
                    src={selectedDoctor.image}
                    className="w-40 h-40 sm:w-52 sm:h-52 md:w-56 md:h-56 lg:w-64 lg:h-64 rounded-[2.2rem] object-cover border-4 border-white dark:border-slate-800 shadow-2xl"
                    alt="doctor"
                  />
                </div>
                <div className="mt-4">
                  <div className="bg-emerald-500/10 backdrop-blur-md text-emerald-600 dark:text-emerald-400 text-[10px] font-black px-4 py-2 rounded-full flex items-center gap-2 border border-emerald-500/20 uppercase tracking-widest shadow-sm">
                    <FaShieldAlt className="animate-pulse" />
                    Verified Specialist
                  </div>
                </div>
              </div>

              {/* RIGHT: CONTENT */}
              <div className="flex-1 flex flex-col py-2">

                {/* Header Info & Action Button */}
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="text-center md:text-left">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                      {selectedDoctor.name}
                    </h1>
                    <div className="flex items-center justify-center md:justify-start gap-3 mt-4">
                      {/* The Specialty Badge */}
                      <div className="group relative flex items-center gap-2.5 px-4 py-2 rounded-xl bg-primary/5 border border-primary/20 dark:bg-primary/10 transition-all hover:bg-primary hover:shadow-lg hover:shadow-primary/30 duration-300 cursor-default">

                        {/* Animated Medical Icon Container */}
                        <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-primary shadow-md group-hover:bg-white group-hover:text-primary transition-colors">
                          <FaStethoscope className="text-[12px] animate-pulse" />
                        </div>

                        {/* Label and Value */}
                        <div className="flex flex-col items-start leading-none">
                          <span className="text-[9px] font-black text-primary/60 dark:text-primary/80 uppercase tracking-[0.15em] group-hover:text-gray/80">
                            Expertise
                          </span>
                          <p className="text-primary dark:text-primary-light font-black text-xs sm:text-sm uppercase tracking-wider group-hover:text-gray transition-colors">
                            {selectedDoctor.specialty} Specialist
                          </p>
                        </div>

                        {/* Subtle Glow Effect */}
                        <div className="absolute inset-0 rounded-xl bg-primary/20 blur-xl opacity-0 group-hover:opacity-40 transition-opacity" />
                      </div>
                    </div>
                  </div>

  
                </div>

                {/* Stats Grid */}
                <div className="mt-10 grid grid-cols-1 xs:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-y-8 gap-x-6 text-left">

                  {/* Experience */}
                  <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Experience</span>
                    <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                      <FaBriefcase className="text-primary text-xs" />
                      <span className="text-sm sm:text-base">{selectedDoctor.experience} Years</span>
                    </div>
                  </div>

                  {/* Feedback */}
                  <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Feedback</span>
                    <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                      <FaStar className="text-yellow-500 text-xs" />
                      <span className="text-sm sm:text-base">
                        {selectedDoctor.rating} <small className="text-slate-400 font-medium">({selectedDoctor.totalReviews})</small>
                      </span>
                    </div>
                  </div>

                  {/* Gender - NEW */}
                  <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gender</span>
                    <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                      <span className="w-5 h-5 rounded-md bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
                        <FaUser className="text-indigo-500 text-[10px]" />
                      </span>
                      <span className="text-sm sm:text-base capitalize">{selectedDoctor.gender || 'Not Specified'}</span>
                    </div>
                  </div>

                 

                  {/* Consultation Fee */}
                  <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Consultation</span>
                    <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                      <FaMoneyBillWave className="text-emerald-500 text-xs" />
                      <span className="text-sm sm:text-base">${selectedDoctor.fee}</span>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone</span>
                    <div className="flex flex-col gap-1 mt-1">
                      {selectedDoctor.phone?.map((num, i) => (
                        <a key={i} href={`tel:${num}`} className="flex items-center gap-2 text-slate-900 dark:text-white font-black text-[11px] sm:text-xs hover:text-primary transition-colors">
                          <FaPhone className="text-blue-400 text-[10px]" />
                          {num.trim()}
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4 lg:col-span-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email Address</span>
                    <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black mt-1">
                      <FaEnvelope className="text-primary text-[10px] shrink-0" />
                      <span className="text-[11px] sm:text-xs break-all">{selectedDoctor.email}</span>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4 xs:col-span-2 lg:col-span-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</span>
                    <div className="flex items-start gap-2 text-slate-900 dark:text-white font-black mt-1">
                      <FaMapMarkerAlt className="text-blue-500 text-xs mt-1 shrink-0" />
                      <span className="text-[11px] sm:text-xs leading-relaxed break-words">{selectedDoctor.address}</span>
                    </div>
                  </div>

                   {/* Language - NEW */}
                   <div className="flex flex-col gap-1 border-l-2 border-slate-100 dark:border-slate-800 pl-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Languages</span>
                    <div className="flex items-center gap-2 text-slate-900 dark:text-white font-black">
                      <span className="w-5 h-5 rounded-md bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
                        <FaGlobe className="text-violet-500 text-[10px]" />
                      </span>
                      <span className="text-sm sm:text-base">{selectedDoctor.language || 'English'}</span>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </section>



          {/*universities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold mb-3 flex items-center gap-2 dark:text-white uppercase text-xs tracking-widest text-primary"><FaInfoCircle /> Professional Bio</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{selectedDoctor.description}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <h3 className="font-bold mb-3 flex items-center gap-2 dark:text-white uppercase text-xs tracking-widest text-primary"><FaSchool /> Academic Credentials</h3>
              <ul className="space-y-3">
                {selectedDoctor.universities?.length > 0 ? (
                  selectedDoctor.universities.map((uni, i) => (
                    <li
                      key={i}
                      className="text-sm border-l-4 border-primary/30 pl-3 py-1 bg-slate-50 dark:bg-slate-800/50 rounded-r-lg"
                    >
                      <p className="font-bold dark:text-white">{uni.trim()}</p>
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-slate-400 italic">
                    Credentials pending verification
                  </li>
                )}
              </ul>
            </div>
          </div>
          {/* PATIENT FEEDBACK SECTION */}
          <section className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-2xl font-black dark:text-white tracking-tight">Patient Feedback</h3>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Verified Clinical Experiences</p>
              </div>
              <button
                onClick={async () => {
                  if (!isAuth) {
                    toast.error("Please login to review");
                    return;
                  }
                  const eligible = await checkReviewEligibility(selectedDoctor.id, user.PatientID);
                  console.log(eligible);
                  console.log("User object:", user);
                  if (eligible) {
                    setShowReviewModal(true);
                  } else {
                    toast.error("You can only review after a completed appointment");
                  }
                }}
                className="bg-primary text-background-dark px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
              >
                Rate Experience
              </button>

            </div>
            <div className="space-y-6">
              {Array.isArray(selectedDoctor.reviews) && selectedDoctor.reviews.length > 0 ? (
                selectedDoctor.reviews.map((rev, i) => (
                  <div key={rev.id} className="group bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl transition-colors hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-slate-100 dark:hover:border-slate-700">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      {/* Profile Photo Linked to Details */}
                      <div
                       
                        className="relative group/patient"
                      >
                        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-slate-800 shadow-sm ring-1 ring-slate-100 group-hover/patient:ring-emerald-500 transition-all flex items-center justify-center bg-white">
                          <img
                            src={rev.patientPhoto || rev.ProfilePhoto
                              ? `http://localhost:5000${rev.patientPhoto || rev.ProfilePhoto}`
                              : `https://ui-avatars.com/api/?name=${encodeURIComponent(rev.patientName)}&background=ffffff&color=10b981&bold=true`
                            }
                            alt={rev.patientName}
                            className="w-full h-full object-cover group-hover/patient:scale-110 transition-transform duration-300"
                            onError={(e) => {
                              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(rev.patientName)}&background=ffffff&color=10b981&bold=true`;
                            }}
                          />
                        </div>
                
                      </div>
                
                      <div className="flex flex-col">
                        <span className="font-bold dark:text-white text-sm leading-none mb-1">
                          {rev.patientName}
                        </span>
                        {/* Review Date added here */}
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                          <FaCalendarAlt className="text-[9px]" />
                          <span>{new Date(rev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                      </div>
                    </div>
                
                    <div className="flex text-yellow-500 text-xs bg-white dark:bg-slate-900 px-3 py-1 rounded-full shadow-sm border border-slate-100 dark:border-slate-800">
                      {[...Array(5)].map((_, star) => (
                        <FaStar key={`review-${rev.id}-star-${star}`} className={star < rev.rating ? "text-yellow-500" : "text-slate-200 dark:text-slate-700"} />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm italic leading-relaxed pl-1">"{rev.comment}"</p>
                </div>
                ))
              ) : (
                <div className="text-center py-10 opacity-40">
                  <FaInfoCircle className="mx-auto text-3xl mb-2" />
                  <p className="text-sm font-bold uppercase tracking-widest">No reviews found for this specialist</p>
                </div>
              )}
            </div>

            {/* Review Modal */}
            {showReviewModal && (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-900/60 backdrop-blur-md z-[800] p-4">
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100 dark:border-slate-800 relative">
            
            {/* Close Button (X) */}
            <button 
                onClick={() => setShowReviewModal(false)}
                className="absolute top-5 right-5 p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-full transition-all duration-200 group"
            >
                <MdClose size={18} className="group-hover:rotate-90 transition-transform duration-300" />
            </button>

            {/* Header Area */}
            <div className="px-8 pt-12 pb-6 text-center">
                <h2 className="text-xl font-black italic tracking-tighter text-slate-900 dark:text-white uppercase leading-none">
                    Rate your <span className="text-emerald-500">Experience</span>
                </h2>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                    Dr. {selectedDoctor?.name}
                </p>
            </div>

            <div className="px-8 pb-10">
                {/* Interactive Stars */}
                <div className="flex justify-center gap-2 mb-8 bg-emerald-50/50 dark:bg-emerald-500/5 py-4 rounded-2xl">
                    {[...Array(5)].map((_, i) => (
                        <button
                            key={`modal-star-${i}`}
                            onClick={() => setRating(i + 1)}
                            className={`text-3xl transition-all duration-300 transform hover:scale-110 ${
                                i < rating 
                                ? "text-emerald-400 drop-shadow-[0_0_5px_rgba(52,211,153,0.3)]" 
                                : "text-slate-200 dark:text-slate-700"
                            }`}
                        >
                            ★
                        </button>
                    ))}
                </div>

                {/* Comment Box */}
                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Briefly describe your visit..."
                    className="w-full p-4 min-h-[120px] bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none text-sm font-medium mb-6"
                />

                {/* Submit Button */}
                <button
                    onClick={async () => {
                        if (rating === 0 || comment.trim() === "") {
                            toast.error("Please provide both rating and comment");
                            return;
                        }
                        await submitReview({
                            doctorId: selectedDoctor.id,
                            patientId: user.PatientID,
                            rating,
                            comment,
                        });
                        setShowReviewModal(false);
                        setRating(0);
                        setComment("");
                    }}
                    className="w-full bg-emerald-500 text-slate-900 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-emerald-400 transition-all shadow-lg active:scale-95"
                >
                    Submit Review
                </button>
            </div>
        </div>
    </div>
)}

          </section>
        </div>


        {/* RIGHT SIDE CALENDAR */}
        <aside className="w-full xl:max-w-[290px] xl:min-w-280px]">
          <div className="xl:sticky xl:top-24 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-[0_32px_64px_-15px_rgba(0,0,0,0.07)]">

            {/* Minimalist Header */}
            <div className="p-7 border-b border-slate-50 dark:border-slate-800/50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-slate-900 dark:text-white font-black text-base tracking-tight">
                    Schedule
                  </h2>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-[0.15em] mt-0.5">
                    Real-time Availability
                  </p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-100 dark:border-slate-700">
                  <FaCalendarAlt className="text-slate-400 text-sm" />
                </div>
              </div>
            </div>

            {/* Calendar Body */}
            <div className="p-7">
              <div className="space-y-8 max-h-[550px] overflow-y-auto pr-3 custom-scrollbar">

                {weekDays.map((day) => {
                  const slots = selectedDoctor.availability?.filter(s => s.day === day) || [];
                  const hasSlots = slots.length > 0;

                  return (
                    <div key={day} className="relative">
                      {/* Day Indicator */}
                      <div className="flex items-center gap-4 mb-5">
                        <span className="text-[10px] font-black text-slate-900 dark:text-slate-200 uppercase tracking-[0.2em]">
                          {day}
                        </span>
                        <div className="h-[1px] flex-1 bg-gradient-to-r from-slate-100 to-transparent dark:from-slate-800"></div>
                      </div>

                      {hasSlots ? (
                        <div className="flex flex-col gap-2">
                          {slots.map((slot) => {
                            const isAvailable = slot.status === 'Available';
                            return (
                              <button
                                key={slot.id}
                                disabled={!isAvailable}
                                className={`
                          group flex items-center justify-between px-4 py-3 rounded-2xl border transition-all duration-200
                          ${isAvailable
                                    ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-primary hover:shadow-md hover:shadow-primary/5 active:scale-[0.98]'
                                    : 'bg-slate-50/50 dark:bg-slate-800/20 border-transparent opacity-40 cursor-not-allowed'
                                  }
                        `}
                              >
                                {/* Time Range */}
                                <div className="flex items-center gap-3 justify-center w-full">
                                  <div className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-primary animate-pulse' : 'bg-slate-300'}`}></div>
                                  <span className="text-[12px] font-bold text-slate-700 dark:text-slate-300 tracking-tight">
                                    {slot.startTime?.substring(0, 5)}
                                    <span className="mx-2 text-slate-300 dark:text-slate-600 font-medium">—</span>
                                    {slot.endTime?.substring(0, 5)}
                                  </span>
                                </div>

                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="py-4 px-4 rounded-2xl border border-dashed border-slate-100 dark:border-slate-800 flex items-center justify-center">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic opacity-50">
                            No Slots Available
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Modern CTA */}
              <div className="mt-8 pt-6">
                <Link
                  to={isLoggedIn ? `/book/${selectedDoctor.id}` : "#"}

                  onClick={(e) => {
                    if (!isLoggedIn) {
                      e.preventDefault(); // Stop navigation if not logged in
                      toast.error("Please login to confirm your appointment", {
                        style: { borderRadius: '15px', background: '#112116', color: '#fff' }
                      });
                    }
                  }}
                  className="w-full bg-slate-950 dark:bg-primary text-white dark:text-slate-950 py-5 rounded-[1.2rem] font-black text-xs uppercase tracking-[0.15em] transition-all hover:bg-slate-800 dark:hover:bg-emerald-400 hover:shadow-xl hover:shadow-primary/10 active:scale-95 inline-block text-center"
                >
                  Book Now
                </Link>
                <p className="text-center text-[9px] text-slate-400 font-bold mt-4 uppercase tracking-tighter">
                  Instant confirmation • Secure appointment
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default DoctorDetail;