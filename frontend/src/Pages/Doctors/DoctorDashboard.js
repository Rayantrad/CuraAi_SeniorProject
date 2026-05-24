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
  const [viewMode, setViewMode] = useState('today'); // 'today', 'upcoming', 'history'
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenPrescription = (appt) => {
    setSelectedAppt(appt);
    setIsModalOpen(true);
  };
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
  const getStatusStyles = (status) => {
    switch (status) {
      case 'Completed': return 'text-emerald-500 bg-emerald-50 border-emerald-100';
      case 'Cancelled': return 'text-rose-500 bg-rose-50 border-rose-100';
      case 'Scheduled': return 'text-blue-500 bg-blue-50 border-blue-100';
      default: return 'text-slate-500 bg-slate-50 border-slate-100';
    }
  };
  // Log for debugging
  console.log("Found for Today:", todayAppts.length);
  const renderSection = (title, list) => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-4">
        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">{title}</h4>
        <div className="h-px flex-1 bg-slate-100" />
      </div>

      {list.length === 0 ? (
        <div className="py-10 text-center border-2 border-dashed border-slate-100 rounded-[2.5rem]">
          <p className="text-slate-400 font-medium italic">No records found for this category.</p>
        </div>
      ) : (
        list.map((appt, i) => (
          <div key={i} className="group bg-white flex flex-col md:flex-row items-start md:items-center justify-between p-4 md:p-6 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 hover:border-emerald-200 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500 relative overflow-hidden gap-6">

            {/* Subtle background glow on hover */}
            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 md:gap-8 w-full">

              {/* Profile Photo with Tooltip Link */}
              <Link
                to={`/patient/${appt.patientId || appt.PatientID}`}
                className="relative group/patient shrink-0 self-center sm:self-auto"
              >
                <div className="relative size-16 md:size-20 rounded-full overflow-hidden border-4 border-white shadow-lg bg-slate-50">
                  <img
                    src={appt.patientPhoto || appt.ProfilePhoto
                      ? `http://localhost:5000${appt.patientPhoto || appt.ProfilePhoto}`
                      : `https://ui-avatars.com/api/?name=${encodeURIComponent(appt.PatientName)}&background=ffffff&color=10b981&bold=true`
                    }
                    alt={appt.PatientName}
                    className="w-full h-full object-cover  transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(appt.PatientName)}&background=ffffff&color=10b981&bold=true`;
                    }}
                  />
                </div>
                {/* Tooltip */}
                
              </Link>

              {/* Chrono Badge (Responsive: hidden on mobile, flex on sm+) */}
              <div className="hidden sm:flex items-center shrink-0">
                <div className="flex flex-col items-center justify-center w-14 h-16 md:w-16 md:h-20 bg-slate-50 rounded-l-2xl border-y border-l border-slate-100 group-hover:bg-emerald-50 transition-colors">
                  <span className="text-[9px] font-black text-slate-400 group-hover:text-emerald-600 uppercase tracking-widest">
                    {new Date(appt.Date).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                  <span className="text-lg md:text-xl font-black text-slate-700 group-hover:text-emerald-700 tracking-tighter">
                    {new Date(appt.Date).getDate()}
                  </span>
                </div>
                <div className="z-10 -mx-1 size-2 rounded-full bg-white border-2 border-slate-200 group-hover:border-emerald-500 transition-colors" />
                <div className="flex flex-col items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-white rounded-r-2xl border-y border-r border-slate-100 shadow-sm group-hover:border-emerald-100">
                  <span className="text-xs md:text-sm font-black text-slate-800 flex items-center gap-1">
                    {appt.StartTime.substring(0, 5)}
                    <span className="text-[9px] text-emerald-500 animate-pulse">●</span>
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                    {parseInt(appt.StartTime) >= 12 ? 'PM' : 'AM'}
                  </span>
                </div>
              </div>

              {/* Patient Info & Diagnosis */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h4 className="font-black text-lg md:text-xl text-slate-800 tracking-tight group-hover:text-emerald-900 truncate">
                    {appt.PatientName}
                  </h4>
                  {/* Mobile-only status badge */}
                  <span className={`sm:hidden text-[8px] font-black px-2 py-0.5 rounded-full border ${appt.Status === 'Completed' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-blue-50 border-blue-100 text-blue-600'
                    }`}>
                    {appt.Status}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50/50 px-3 py-1 rounded-full border border-emerald-100/50">
                      <Activity size={10} />
                      {appt.Title || 'General Consultation'}
                    </div>
                    {appt.Notes && (
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 truncate max-w-[200px]">
                        <FileText size={10} /> {appt.Notes}
                      </div>
                    )}
                  </div>

                  {/* FINAL DIAGNOSIS DISPLAY */}
                  {appt.FinalDiagnosis && (
                    <div className="flex items-center gap-2 mt-1">
                      <div className="p-1.5 rounded-lg bg-slate-50 border border-slate-100">
                        <ClipboardList size={12} className="text-slate-400" />
                      </div>
                      <p className="text-[11px] font-medium text-slate-600 italic">
                        <span className="font-black text-slate-400 uppercase text-[9px] not-italic mr-1">Diagnosis:</span>
                        {appt.FinalDiagnosis}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions Section */}
            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end pt-4 md:pt-0 border-t md:border-t-0 border-slate-50">
              <div className="text-right hidden sm:block mr-4">
                <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">Status</p>
                <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${getStatusStyles(appt.Status)}`}>
                  {appt.Status}
                </span>
              </div>

              {/* Prescription Button (Only for Completed) */}
              {appt.Status === 'Completed' && (
                <button
                  onClick={() => handleOpenPrescription(appt)}
                  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20 active:scale-95 whitespace-nowrap"
                >
                  <FileText size={14} />
                  Prescription
                </button>
              )}
            </div>
          </div>
        ))
      )}

      {/* Integration of your Modal */}
      <PrescriptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        appt={selectedAppt}
      />
    </div>
  );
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
              <div className="relative">
                <NextPatientCard nextAppt={todayAppts[0]} />
              </div>
            </div>

            {/* 2. Feedback Sidebar with Fixed Height Scroll */}
            <div className="bg-white rounded-[3rem] border overflow-hidden border-slate-100 shadow-sm flex flex-col  max-h-[630]">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Feedback Feed</h3>
                  <p className="text-[10px] text-emerald-500 font-bold">Patient Experience</p>
                </div>
                <div className="size-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 font-black text-xs">
                  {reviews?.length || 0}
                </div>
              </div>

              {/* If more than 2 reviews, scroll kicks in. h-[400px] ensures it fits 2-3 comfortably before scrolling */}
              <div className="p-4 pb-10 overflow-y-auto custom-scrollbar flex-1">
                {reviews && reviews.length > 0 ? (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <PatientReviewCard key={rev.ReviewID} review={rev} />
                    ))}
                  </div>
                ) : (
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

        {/* --- BOTTOM SECTION: FULL WIDTH WORK AREA --- */}
       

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
          No upcoming sessions scheduled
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
          No upcoming sessions scheduled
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
        <button className="group w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-[2rem] font-black text-[10px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-100">
          Launch Medical Dashboard
          <ChevronRight size={16} className="group-hover:translate-x-1.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
const PrescriptionModal = ({ isOpen, onClose, appt }) => {
  if (!isOpen || !appt) return null;

  // Data Mapping
  const patientFirstName = appt.FirstName || appt.PatientName?.split(' ')[0] || "Patient";
  const patientLastName = appt.LastName || appt.PatientName?.split(' ').slice(1).join(' ') || "";
  const patientGender = appt.Gender || "M/F";
  const patientAge = appt.DateOfBirth
    ? new Date().getFullYear() - new Date(appt.DateOfBirth).getFullYear()
    : "N/A";

  const handleDownloadPDF = () => {
    const element = document.getElementById('printable-prescription');

    // 1. Create a clone to manipulate without affecting the UI
    const clone = element.cloneNode(true);

    // 2. Remove UI elements that shouldn't be on paper
    const closeBtn = clone.querySelector('button[title="Close Modal"]');
    const actionBar = clone.querySelector('.action-bar');
    if (closeBtn) closeBtn.remove();
    if (actionBar) actionBar.remove();

    // 3. FORCE A4 LAYOUT: This fixes the "info to the right" and "single page" issues
    Object.assign(clone.style, {
      width: "210mm",      // Standard A4 Width
      height: "297mm",     // Standard A4 Height
      maxWidth: "none",    // Remove any Tailwind max-w constraints
      margin: "0",
      padding: "15mm",     // Internal padding so text isn't touching the edge
      borderRadius: "0",   // Real paper doesn't have rounded corners
      boxShadow: "none",
      border: "none",
      display: "flex",
      flexDirection: "column"
    });

    const opt = {
      margin: 0, // We handle padding inside the clone style instead
      filename: `Prescription_${patientFirstName}.pdf`,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: {
        scale: 2, // 2 is usually enough for clarity while keeping file size low
        useCORS: true,
        logging: false,
        backgroundColor: "#FFFFFF",
        windowWidth: 794, // Standard A4 pixel width at 96 DPI
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
        compress: true
      }
    };

    // 4. Generate the PDF
    html2pdf().set(opt).from(clone).save();
  };

  return (
    <div className="fixed inset-0 !m-0 backdrop-blur-xl z-[9999] flex justify-center items-start overflow-y-auto p-4 md:p-10 bg-slate-900/40">

      <style dangerouslySetInnerHTML={{
        __html: `
                  @media screen {
                      .hide-on-screen { display: none !important; }
                  }
                  /* Ensure background colors render in the canvas capture */
                  .bg-emerald-500 { background-color: #10b981 !important; -webkit-print-color-adjust: exact; }
              `
      }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        id="printable-prescription"
        className="bg-white w-full max-w-3xl rounded-[2.5rem] shadow-2xl flex flex-col relative border border-slate-100 my-auto overflow-hidden"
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

          <div className="text-right flex flex-col items-end">
            <button
              onClick={onClose}
              className="mb-4 p-2 bg-slate-100 hover:bg-rose-100 hover:text-rose-600 rounded-full transition-all"
              title="Close Modal"
            >
              <MdClose size={20} />
            </button>
            <p className="text-xs font-black text-slate-800 uppercase tracking-widest">Date Issued</p>
            <p className="text-sm font-bold text-slate-600">
              {new Date(appt.Date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-8 flex-grow">
          {/* --- PATIENT INFO --- */}
          <div className="flex justify-between items-end pb-6 border-b-2 border-slate-50">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Patient Record</p>
              <h3 className="text-3xl font-black text-slate-900 italic tracking-tighter">
                {patientFirstName} <span className="text-emerald-600">{patientLastName}</span>
              </h3>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="block text-[10px] font-black text-slate-400 uppercase">Age</span>
                <span className="text-lg font-bold text-slate-800">{patientAge}</span>
              </div>
              <div className="h-8 w-[1px] bg-slate-200 rotate-12" />
              <div className="text-right">
                <span className="block text-[10px] font-black text-slate-400 uppercase">Gender</span>
                <span className="text-lg font-bold text-slate-800 uppercase">{patientGender}</span>
              </div>
            </div>
          </div>

          {/* --- DIAGNOSIS --- */}
          <div>
            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.4em] mb-2">Clinical Diagnosis</p>
            <h2 className="text-2xl font-black text-slate-900 italic tracking-tighter uppercase">
              {appt.FinalDiagnosis || "General Medical Evaluation"}
            </h2>
          </div>

          {/* --- MEDICINES --- */}
          <div className="space-y-8">
            {appt.Medicines?.map((med, i) => (
              <div key={i} className="relative pl-6 border-l-4 border-emerald-500/10">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Prescription {i + 1}</p>
                  <p className="text-[11px] font-bold text-slate-400">{med.StartDate} → {med.EndDate}</p>
                </div>
                <h3 className="text-2xl font-black text-slate-900 italic uppercase mb-2">{med.MedicineName}</h3>
                <div className="flex gap-6 text-sm">
                  <p><span className="font-black text-slate-400 uppercase text-[9px] mr-2">Dosage:</span>{med.Dosage}</p>
                  <p><span className="font-black text-slate-400 uppercase text-[9px] mr-2">Freq:</span>{med.Frequency}</p>
                </div>
                {med.Notes && (
                  <div className="mt-3 p-3 bg-slate-50 rounded-xl text-xs italic text-slate-600 border border-slate-100">
                    " {med.Notes} "
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* --- FOOTER --- */}
        <div className="px-8 py-8 border-t border-slate-50 flex justify-between items-center bg-white">
          <div className="flex items-center gap-3">
            <MdQrCode2 size={40} className="text-slate-300" />
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">CuraAi Digital<br />ID Verified</span>
          </div>
          <div className="text-center">
            <div className="font-serif italic text-xl border-b-2 border-slate-900 px-6 pb-1">Dr. {appt.DoctorName}</div>
            <p className="text-[8px] font-black text-slate-900 uppercase mt-2">Authorized Signature</p>
          </div>
        </div>

        {/* --- ACTION BAR --- */}
        <div className="action-bar p-5 bg-slate-900">
          <button
            onClick={handleDownloadPDF}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all shadow-lg active:scale-[0.98]"
          >
            Finalize & Save as PDF
          </button>
        </div>
      </motion.div>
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

            {/* Tooltip positioned perfectly above photo */}
            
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

