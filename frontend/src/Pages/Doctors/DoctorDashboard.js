import React, { useEffect, useState } from 'react';
import { useProviders } from '../../Context/ProviderContext';
import { useAuth } from '../../Context/UserContext';
import {
  ComposedChart, Area, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Label
} from 'recharts';
import { Activity, ClipboardList, Clock, FileText, User, Users, Calendar, Star, CheckCircle, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
// 1. Framer Motion for the animation (Line 699)
import { motion } from 'framer-motion';
import html2pdf from 'html2pdf.js';

import {
  MdLocalHospital,
  MdClose,
  MdQrCode2
} from 'react-icons/md';

const DoctorDashboard = () => {
  const { clinicData, fetchClinicOverview, reviews, loading } = useProviders();
  const { user } = useAuth();


  useEffect(() => {
    if (user?.UserID) {
      fetchClinicOverview(user.UserID);
    }
  }, [user?.UserID, fetchClinicOverview]);

  if (loading || !clinicData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="size-12 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-emerald-600 font-black tracking-widest uppercase animate-pulse">Syncing Clinic Data...</p>
      </div>
    );
  }

  const { overview, trends, allAppointments } = clinicData;
  // 1. Get Today's "Start of Day" (00:00:00 local)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // 2. Filter using Date objects
  const todayAppts = [];
  const upcomingAppts = [];
  const historyAppts = [];

  allAppointments.forEach(appt => {
    const apptDate = new Date(appt.Date);
    apptDate.setHours(0, 0, 0, 0); // Strip time for clean comparison

    const isToday = apptDate.getTime() === today.getTime();
    const isPast = apptDate.getTime() < today.getTime();
    const isFuture = apptDate.getTime() > today.getTime();

    const isInactive = appt.Status === 'Completed' || appt.Status === 'Cancelled';

    if (isToday) {
      todayAppts.push(appt);
    } else if (isFuture && appt.Status === 'Scheduled') {
      upcomingAppts.push(appt);
    } else if (isPast || isInactive) {
      historyAppts.push(appt);
    }
  });

//  Fixed with loose comparison or explicit string conversion to prevent data type mismatch
//  If the backend already filters this array for the logged-in doctor, just do this:
const doctorSpecificReviews = reviews || [];

  console.log("What a single review looks like:", reviews?.[0]);

//  Add this debug log right below it to see exactly what data types are clashing in your console
console.log("Auth UserID:", user?.UserID, typeof user?.UserID, " | First Review DoctorID:", reviews?.[0]?.UserID, typeof reviews?.[0]?.DoctorID);
  return (
    <div className="min-h-screen ">
      {/* --- STRATEGIC TOP BAR --- */}
      <div className=" border-b border-slate-100 sticky top-0 z-30 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">

        {/* Left Side: Welcome Text */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100 flex items-center gap-2">
              <div className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                Clinic Overview
              </span>
            </div>
          </div>


          <h1 className="text-4xl font-black text-slate-800 tracking-tighter">
            Welcome back, <span className="text-emerald-500">
              Dr. {clinicData?.doctorInfo?.FirstName} {clinicData?.doctorInfo?.LastName || 'Provider'}
            </span>
          </h1>
          <p className="text-slate-400 font-medium mt-1">
            You have <span className="text-slate-600 font-bold">{overview.upcoming} appointments</span> scheduled for the upcoming period.
          </p>
        </div>

        {/* Right Side: Quick Date Display */}
        <div className="hidden md:flex items-center gap-4 px-6 py-3 bg-white rounded-3xl border border-slate-100 shadow-sm self-center md:self-end">
          <div className="size-10 rounded-xl bg-slate-50 flex items-center justify-center text-emerald-500">
            <Calendar size={20} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Today's Date</p>
            <p className="text-sm font-bold text-slate-700">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

      </div>
      <div className="mx-auto  space-y-8">

        {/* --- TOP GRID: ANALYTICS & STRATEGY --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* LEFT COLUMN: STATS & CHART (8 Units) */}
          <div className="lg:col-span-8 space-y-8">
            {/* 1. Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Patients" val={overview.totalPatients} icon={Users} color="emerald" />
              <StatCard label="Upcomming" val={overview.upcoming} icon={Calendar} color="blue" />
              <StatCard label="Done" val={overview.completed} icon={CheckCircle} color="teal" />
              <StatCard label="Rating" val={Number(overview.satisfaction).toFixed(0)} icon={Star} color="orange" />
            </div>

            {/* 2. Main Analytics Chart */}
            <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm relative overflow-hidden">
              <div className="flex justify-between items-center mb-8 relative z-10">
                <div>
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">Clinic Flow Trends</h3>
                  <p className="text-xs text-slate-400 font-medium">Monthly patient volume overview</p>
                </div>
              </div>
              {/* Setting defaultView to 'overall' or 'monthly' based on your component props */}
              <ClinicActivityChart
                weeklyData={clinicData.weeklyTrends}
                overallData={clinicData.overallTrends}
                defaultView="overall"
              />
            </div>
          </div>

          {/* RIGHT COLUMN: PRIORITY & REVIEWS (4 Units) */}
          <div className="lg:col-span-4 space-y-8">
            {/* 1. The Priority Card */}
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-[2.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              {/* <div className="relative">
                <NextPatientCard nextAppt={todayAppts[0]} />
              </div> */}

              <div className="relative">
                {/* Finds the first appointment that is still 'Scheduled' */}
                <NextPatientCard
                  nextAppt={todayAppts.find(appt => (appt.Status || appt.status) === 'Scheduled')}
                />
              </div>
            </div>

            {/* 2. Feedback Sidebar with Fixed Height Scroll */}
            <div className="bg-white rounded-[3rem] border overflow-hidden border-slate-100 shadow-sm flex flex-col max-h-[630px]">
    <div className="p-6 border-b border-slate-50 flex items-center justify-between">
      <div>
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Feedback Feed</h3>
        <p className="text-[10px] text-emerald-500 font-bold">Patient Experience</p>
      </div>
      <div className="size-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-black text-xs">
        {/* 👇 Updated to reflect the filtered count */}
        {doctorSpecificReviews.length} 
      </div>
    </div>

    {/* Scroll Container */}
    <div className="p-4 pb-10 overflow-y-auto custom-scrollbar flex-1">
      {/* 👇 Check the filtered array instead */}
      {doctorSpecificReviews.length > 0 ? (
        <div className="space-y-3">
          {doctorSpecificReviews.map((rev) => (
            <PatientReviewCard key={rev.ReviewID} review={rev} />
          ))}
        </div>
      ) : (
        /* This will cleanly show up for a new doctor with 0 reviews */
        <div className="py-20 text-center space-y-3">
          <div className="size-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200">
            <Star size={20} />
          </div>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Waiting for feedback</p>
        </div>
      )}
    </div>
  </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const StatCard = ({ label, val, icon: Icon, color }) => {
  // Map our colors to Tailwind classes for dynamic styling
  const theme = {
    emerald: "text-emerald-600 bg-emerald-50 border-emerald-100 group-hover:bg-emerald-500",
    blue: "text-blue-600 bg-blue-50 border-blue-100 group-hover:bg-blue-500",
    teal: "text-teal-600 bg-teal-50 border-teal-100 group-hover:bg-teal-500",
    orange: "text-orange-600 bg-orange-50 border-orange-100 group-hover:bg-orange-500",
  };

  const glow = {
    emerald: "group-hover:shadow-emerald-500/20",
    blue: "group-hover:shadow-blue-500/20",
    teal: "group-hover:shadow-teal-500/20",
    orange: "group-hover:shadow-orange-500/20",
  };

  return (
    <div className={`group relative bg-white p-6 rounded-[2.5rem] border border-slate-100 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] ${glow[color]}`}>

      {/* Decorative background element */}
      <div className="absolute top-6 right-8 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
        <Icon size={80} strokeWidth={1} />
      </div>

      <div className="relative z-10">
        {/* Icon Container */}
        <div className={`size-14 rounded-2xl border flex items-center justify-center mb-8 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 group-hover:text-white ${theme[color]}`}>
          <Icon size={28} strokeWidth={2.5} />
        </div>

        {/* Label with improved letter spacing */}
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400 mb-2 group-hover:text-slate-500 transition-colors">
          {label}
        </p>

        {/* Value with kerning adjustment */}
        <div className="flex items-baseline gap-1">
          <h2 className="text-5xl font-black text-slate-800 tracking-tighter group-hover:text-slate-900 transition-colors">
            {val}
          </h2>
          {/* Subtle indicator for growth/status */}
          <span className="size-2 rounded-full bg-emerald-400 animate-pulse mb-2" />
        </div>
      </div>

      {/* Bottom accent bar */}
      <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-1.5 rounded-t-full transition-all duration-500 group-hover:w-1/3 ${theme[color].split(' ')[2].replace('border-', 'bg-')}`} />
    </div>
  );
};

const ClinicActivityChart = ({ weeklyData, overallData }) => {
  const [range, setRange] = useState('overall');
  const activeData = range === 'weekly' ? weeklyData : overallData;

  return (
    <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tighter">Clinic Vitality</h3>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">
            {range === 'weekly' ? 'Last 7 Days Performance' : 'All-Time Historical Growth'}
          </p>
        </div>

        {/* Toggle Switch */}
        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
          {['weekly', 'overall'].map((type) => (
            <button
              key={type}
              onClick={() => setRange(type)}
              className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${range === type ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'
                }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[400px] w-full">
        <ResponsiveContainer>
          <ComposedChart data={activeData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="8 8" vertical={false} stroke="#f1f5f9" />

            <XAxis
              dataKey="day"
              allowDuplicatedCategory={false} // Prevents repeating "Wednesday" labels
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }}
            >
              <Label
                value={range === 'weekly' ? "Days of the Week" : "Monthly Records"}
                offset={-10}
                position="insideBottom"
                fill="#cbd5e1"
                fontSize={10}
                fontWeight={800}
              />
            </XAxis>
            <YAxis
              yAxisId="left"
              allowDecimals={false} // CRITICAL: Removes 2.25, 2.5, etc.
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 10 }}
            >
              <Label
                value="Patient Volume"
                angle={-90}
                position="insideLeft"
                style={{ textAnchor: 'middle', fill: '#cbd5e1', fontSize: 10, fontWeight: 800 }}
              />
            </YAxis>

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  // Find data specifically by their key names
                  const patients = payload.find(p => p.dataKey === "patientCount")?.value || 0;
                  const revenue = payload.find(p => p.dataKey === "revenue")?.value || 0;

                  return (
                    <div className="bg-slate-900 p-5 rounded-3xl border border-slate-800 text-white shadow-2xl">
                      <p className="text-[10px] font-black text-emerald-400 uppercase mb-3">
                        {payload[0].payload.day}
                      </p>
                      <div className="space-y-2">
                        {/* Patients Section - Forced to Integer */}
                        <div className="flex justify-between gap-10">
                          <span className="text-xs text-slate-400 font-bold">Active Patients</span>
                          <span className="text-xs font-black">
                            {Math.round(patients)}
                          </span>
                        </div>

                        {/* Collected Fees Section - Only reflects 'Paid' status */}
                        <div className="flex justify-between gap-10">
                          <span className="text-xs text-slate-400 font-bold">Collected Fees</span>
                          <span className="text-xs font-black text-blue-400">
                            ${Math.round(revenue).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <defs>
              <linearGradient id="colorPatient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>

            <Bar yAxisId="left" dataKey="revenue" barSize={range === 'weekly' ? 40 : 60} fill="#3b82f6" fillOpacity={0.1} radius={[10, 10, 0, 0]} />

            {/* The Line joining the days */}
            <Area
              yAxisId="left"
              type="monotone" // This makes the line curvy and premium
              dataKey="patientCount"
              stroke="#10b981"
              strokeWidth={4}
              fill="url(#colorPatient)" // This uses the gradient we defined
              connectNulls={true}
              isAnimationActive={true}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Meaningful Legend */}
      <div className="mt-8 pt-8 border-t border-slate-50 flex justify-center gap-10">
        <div className="flex items-center gap-3">
          <div className="h-1 w-8 bg-emerald-500 rounded-full" />
          <span className="text-[10px] font-black text-slate-500 uppercase">Patient Flow (Trend Line)</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="size-3 bg-blue-500/20 rounded-sm" />
          <span className="text-[10px] font-black text-slate-500 uppercase">Revenue Generation</span>
        </div>
      </div>
    </div>
  );
};

const NextPatientCard = ({ nextAppt }) => {
  // 1. Basic check if the object exists
  if (!nextAppt) {
    return (
      <div className="bg-white rounded-[3rem] p-12 text-center border border-slate-100 shadow-xl shadow-slate-100/50">
        <User size={48} className="mx-auto text-slate-300 mb-6" />
        <p className="text-sm text-slate-500 font-bold italic">
          No appointments scheduled for today
        </p>
      </div>
    );
  }

  // 2. Status Validation: Only proceed if status is exactly 'Scheduled'
  const currentStatus = (nextAppt.Status || nextAppt.status);

  if (currentStatus !== 'Scheduled') {
    return (
      <div className="bg-white rounded-[3rem] p-12 text-center border border-slate-100 shadow-xl shadow-slate-100/50">
        <User size={48} className="mx-auto text-slate-300 mb-6" />
        <p className="text-sm text-slate-500 font-bold italic">
          No appointments scheduled for today
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[3rem] p-7 relative overflow-hidden border border-slate-100 shadow-2xl shadow-slate-100/50">

      {/* Soft Background Accent (Gradient) */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-emerald-50/50 rounded-l-full blur-3xl opacity-60" />

      <div className="relative z-10">

        {/* Header Section */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <span className="px-4 py-1.5 rounded-full bg-emerald-50 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 border border-emerald-100">
              Up Next
            </span>
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full">
              <Clock size={12} className="text-emerald-500" />
              {nextAppt.StartTime.substring(0, 5)}
            </span>
          </div>
          <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>

        {/* Patient Profile Section */}
        <div className="flex items-center gap-6 mb-5 pb-5 border-b border-slate-100">
          <Link

            className="relative group/patient"
          >
            <div className="relative size-16 rounded-full overflow-hidden border-4 border-white shadow-lg bg-white">
              <img
                src={nextAppt.patientPhoto || nextAppt.ProfilePhoto
                  ? `http://localhost:5000${nextAppt.patientPhoto || nextAppt.ProfilePhoto}`
                  : `https://ui-avatars.com/api/?name=${encodeURIComponent(nextAppt.PatientName)}&background=ffffff&color=10b981&bold=true`
                }
                alt={nextAppt.PatientName}
                className="w-full h-full object-cover group-hover/patient:scale-110 transition-transform duration-500"
                onError={(e) => {
                  e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(nextAppt.PatientName)}&background=ffffff&color=10b981&bold=true`;
                }}
              />
            </div>


          </Link>

          <div>
            <h5 className="text-4xl font-black tracking-tighter text-slate-950 mb-1 leading-tight">
              {nextAppt.PatientName}
            </h5>
            <div className="flex items-center gap-2">
              <CheckCircle size={14} className="text-emerald-500" />
              <span className="text-xs font-bold text-slate-500">Awaiting consultation</span>
            </div>
          </div>
        </div>

        {/* Details Section */}
        <div className="space-y-6 mb-4">
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:border-emerald-100 transition-colors">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Chief Complaint</p>
            <p className="text-sm font-medium text-slate-900">
              {nextAppt.Title || 'General Consultation'}
            </p>
          </div>

          {nextAppt.Notes && (
            <div className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-100 hover:bg-emerald-50 transition-colors">
              <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-1.5">Doctor's Pre-Notes</p>
              <p className="text-xs text-slate-700 italic leading-relaxed">
                "{nextAppt.Notes}"
              </p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <Link to="/doctor-patients" className="group w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-100">
          Launch Medical Dashboard
          <ChevronRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
};


const PatientReviewCard = ({ review }) => {
  if (!review) return null;

  return (
    <div className="bg-white p-3 rounded-[2.5rem] border border-slate-100 hover:border-emerald-200 hover:shadow-2xl hover:shadow-emerald-500/5 transition-all duration-500 group relative">
      <div className="flex items-center gap-4 mb-4">
        {/* Avatar with Tooltip */}
        <div className="relative group/avatar">
          <Link >
            <img
              src={review.ProfilePhoto ? `http://localhost:5000${review.ProfilePhoto}` : `https://ui-avatars.com/api/?name=${review.FirstName}`}
              className="size-12 rounded-full object-cover border-2 border-white shadow-md group-hover/avatar:scale-105 transition-transform"
              alt="patient"
            />

          </Link>
        </div>

        <div className="min-w-0">
          <h4 className="text-sm font-black text-slate-800 truncate tracking-tight">
            {review.FirstName} {review.LastName}
          </h4>
          <div className="flex gap-0.5 mt-0.5">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={10}
                className={i < review.Rating ? "fill-orange-400 text-orange-400" : "text-slate-100"}
              />
            ))}
          </div>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 font-medium leading-relaxed italic line-clamp-3 group-hover:line-clamp-none transition-all duration-500">
        "{review.Comment}"
      </p>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
        <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
          {review.ReviewDate
            ? new Date(review.ReviewDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
            : 'Recently'}
        </p>
        <div className="size-1.5 rounded-full bg-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </div>
  );
};
export default DoctorDashboard;

