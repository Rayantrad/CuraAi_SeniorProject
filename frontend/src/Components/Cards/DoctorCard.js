import React, { useState } from 'react';
import { FaStar, FaMapMarkerAlt,FaRegStar, FaRegCalendarCheck, FaCheckCircle, FaStarHalfAlt, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAuth } from "../../Context/UserContext";
import toast from 'react-hot-toast';

const DoctorCard = ({ doctor }) => {
    const { isAuth } = useAuth();
    const isLoggedIn = isAuth;

    const renderStars = (rating) => {
      const stars = [];
      const fullStars = Math.floor(rating);
      const hasHalfStar = rating % 1 !== 0;

      for (let i = 1; i <= 5; i++) {
          if (i <= fullStars) {
              stars.push(<FaStar key={i} className="text-yellow-400" size={13} />);
          } else if (i === fullStars + 1 && hasHalfStar) {
              stars.push(<FaStarHalfAlt key={i} className="text-yellow-400" size={13} />);
          } else {
              stars.push(<FaRegStar key={i} className="text-gray-300" size={13} />);
          }
      }
      return stars;
  };

    {/* Fallback avatar logic */ }
    const avatarUrl = `https://ui-avatars.com/api/?name=${doctor.name}&background=111816&color=34d399&bold=true`;
    const doctorPhoto = doctor.image ? doctor.image : avatarUrl;

    return (
        <div className="group bg-white rounded-3xl shadow-[0_15px_60px_-15px_rgba(0,0,0,0.05)] border border-gray-100/50 overflow-hidden hover:shadow-2xl hover:border-emerald-50 transition-all duration-300 flex flex-col h-full font-display">

            {/* Content Section (Top aligned as per reference) */}
            <div className="px-5 py-7 flex flex-grow flex-col">
                <div className="flex items-start gap-5">
                    
                    {/* LEFT: IMAGE & VERIFIED STATUS (Premium) */}
                    <div className="shrink-0">
                        <div className="relative p-1 rounded-3xl bg-gradient-to-tr from-emerald-100 via-transparent to-transparent">
                            <img
                                src={doctorPhoto}
                                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-white shadow-xl"
                                alt={doctor.name}
                            />
                            {/* Verified Badge */}
                            <FaCheckCircle className="absolute -bottom-1 -right-1 text-emerald-500 bg-white rounded-full text-2xl border-4 border-white shadow-md no-print" />
                        </div>
                    </div>

                    {/* RIGHT: Name, Specialty, Ratings */}
                    <div className="flex-1 flex flex-col py-1">
                        <h3 className="text-[#111816] font-black text-xl tracking-tighter leading-tight group-hover:text-emerald-600 transition-colors">
                            {doctor.name}
                        </h3>
                        <p className="text-gray-600 font-bold text-[11px] sm:text-xs mt-1 uppercase tracking-widest">
                            {doctor.specialty}
                        </p>
                        <div className="h-0.5 w-10 bg-emerald-500 rounded-full mt-2 no-print" />

                       {/* DYNAMIC STARS HERE */}
                       <div className="flex items-center gap-1.5 mt-3">
                            <div className="flex gap-0.5">
                                {renderStars(doctor.rating || 0)}
                            </div>
                            <span className="text-slate-900 font-black text-xs ">{doctor.rating || '0.0'}</span>
                                       </div>
                                       <div>
                                       <span className="text-slate-400 font-medium text-[10px]  sm:inline">
  ({doctor.reviews} {doctor.reviews === 1 ? 'Review' : 'Reviews'})
</span>
                
                                       </div>
                    </div>
                </div>

                {/* Sub-Specialty / Experience Tags (Premium) */}
                <div className="flex flex-wrap gap-2.5 mt-7 pb-6 border-b border-slate-100/70">
                    {doctor.subSpecialty && (
                        <span className="px-3 py-1.5 bg-slate-50 text-slate-700 text-[10px] font-black rounded-lg border border-slate-100 uppercase tracking-wide">
                            {doctor.subSpecialty}
                        </span>
                    )}
                    <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-lg border border-emerald-100 uppercase tracking-wide">
                        {doctor.experience} Yrs Exp
                    </span>
                    <span className="px-3 py-1.5 bg-yellow-50 text-yellow-800 text-[10px] font-black rounded-lg border border-yellow-100 uppercase tracking-wide">
                        Rating: {doctor.rating}
                    </span>
                </div>

                {/* Vitals Section (Premium List format) */}
                <div className="pt-6 space-y-4">
                    <div className="flex items-start gap-3">
                        <FaMapMarkerAlt className="text-emerald-500 mt-1 shrink-0" size={14} />
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed max-w-sm">
                            {doctor.address || 'Clinic details pending'}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <FaEnvelope className="text-emerald-500 shrink-0" size={14} />
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                            {doctor.Email || 'Syncing Direct Contact...'}
                        </p>
                    </div>
                </div>

            </div>

            {/* Footer / Action Section (Perfect alignment as per reference image) */}
            <div className="px-7 pb-7 pt-4 border-t border-gray-50 bg-slate-50/50 mt-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Link
                        to={`/doctor/${doctor.id}`}
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-900 font-black text-[11px] uppercase tracking-widest transition-all hover:bg-slate-900 hover:border-slate-900 hover:text-white group-hover:shadow-lg"
                    >
                        View Profile
                    </Link>

                    <Link
                        to={`/book/${doctor.id}`}
                        onClick={(e) => {
                            if (!isLoggedIn) {
                                e.preventDefault();
                                toast.error("Syncing Clinical Status... Please login to confirm.", {
                                    style: { borderRadius: '15px', background: '#112116', color: '#fff' }
                                });
                            }
                        }}
                        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-500 text-white font-black text-[11px] uppercase tracking-widest transition-all shadow-[0_10px_30px_-5px_rgba(52,211,153,0.3)] hover:bg-slate-900 hover:text-white active:scale-95 group-hover:shadow-xl"
                    >
                        Book Now
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default DoctorCard;