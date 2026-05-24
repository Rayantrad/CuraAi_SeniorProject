// @ts-nocheck
import React, { useState } from 'react';
import { FaStar, FaMapMarkerAlt, FaRegStar, FaCheckCircle, FaStarHalfAlt, FaEnvelope } from 'react-icons/fa';
import DoctorDetail from './DoctorDetail';

const DoctorCard = ({ doctor }) => {
  const [showDetail, setShowDetail] = useState(false);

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

  const avatarUrl = `https://ui-avatars.com/api/?name=${doctor.name}&background=111816&color=34d399&bold=true`;
  const doctorPhoto = doctor.image ? doctor.image : avatarUrl;

  // Toggle detail view component if triggered
  if (showDetail) {
    return <DoctorDetail doctor={doctor} onClose={() => setShowDetail(false)} />;
  }

  return (
    <div className="group bg-white rounded-3xl shadow-[0_15px_60px_-15px_rgba(0,0,0,0.05)] border border-gray-100/50 overflow-hidden hover:shadow-2xl hover:border-emerald-50 transition-all duration-300 flex flex-col h-full font-sans">
      
      {/* Content Section */}
      <div className="px-5 py-7 flex flex-grow flex-col">
        <div className="flex items-start gap-5">
          
          {/* LEFT: IMAGE & VERIFIED STATUS */}
          <div className="shrink-0">
            <div className="relative p-1 rounded-3xl bg-gradient-to-tr from-emerald-100 via-transparent to-transparent">
              <img
                src={doctorPhoto}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-white shadow-xl"
                alt={doctor.name}
              />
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

            {/* STARS & RATING */}
            <div className="flex items-center gap-1.5 mt-3">
              <div className="flex gap-0.5">
                {renderStars(doctor.rating || 0)}
              </div>
              <span className="text-slate-900 font-black text-xs">{doctor.rating || '0.0'}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium text-[10px] sm:inline">
                ({doctor.reviews || 0} {(doctor.reviews || 0) === 1 ? 'Review' : 'Reviews'})
              </span>
            </div>
          </div>
        </div>

        {/* Sub-Specialty / Experience Tags */}
        <div className="flex flex-wrap gap-2.5 mt-7 pb-6 border-b border-slate-100/70">
          {doctor.subSpecialty && (
            <span className="px-3 py-1.5 bg-slate-50 text-slate-700 text-[10px] font-black rounded-lg border border-slate-100 uppercase tracking-wide">
              {doctor.subSpecialty}
            </span>
          )}
          <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-lg border border-emerald-100 uppercase tracking-wide">
            {doctor.experience || 0} Yrs Exp
          </span>
          <span className="px-3 py-1.5 bg-yellow-50 text-yellow-800 text-[10px] font-black rounded-lg border border-yellow-100 uppercase tracking-wide">
            Rating: {doctor.rating || 0}
          </span>
        </div>

        {/* Vitals Section */}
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

      {/* Footer / Action Section */}
      <div className="px-7 pb-7 pt-4 border-t border-gray-50 bg-slate-50/50 mt-auto">
        
          <button
            onClick={() => setShowDetail(true)}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-900 font-black text-[11px] uppercase tracking-widest transition-all hover:bg-slate-900 hover:border-slate-900 hover:text-white group-hover:shadow-lg"
          >
            View Profile
          </button>

      </div>
    </div>
  );
};

export default DoctorCard;