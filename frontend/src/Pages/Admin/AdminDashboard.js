import React, { useState } from 'react';
import { useAdmin } from '../../Context/AdminContext';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LineChart, Line, Cell,
  PieChart, Pie, Legend, RadialBarChart, RadialBar // Added PieChart, Pie
} from 'recharts';
import {
  Users, Calendar, Clock, Search, TrendingUp, Star,
  ShieldCheck, AlertTriangle, Stethoscope, Zap, Activity, ArrowUpRight,Download
} from 'lucide-react';
import html2pdf from 'html2pdf.js';
 
const AdminDashboard = () => {
  // Add topDoctor here
  const {
    kpis,
    overview,
    leadSpecialist,
    trends,
    doctors,
    peak,
    peakDays,
    weeklyComparison, // Fixes the ESLint "not defined" error
    topDoctor,        // Allows the Lead Specialist to be dynamic
    range,
    dashboard,
    setRange,
    loading
  } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');

  // Percentage Fix: Force logical bounds (0-100)[cite: 1]


  // Smart Insights Logic[cite: 1]
  // 1. SMART INSIGHTS LOGIC (Fixed for Logical Bounds)
  // We calculate the raw growth but cap the DISPLAY value at 100% for UI cleanliness

  const safeRate = (val) => {
    const parsed = parseFloat(val) || 0;
    return Math.min(Math.max(parsed, 0), 100).toFixed(1);
  };

  // Smart Insights Logic (Capped at 100% to prevent the 7775% error)[cite: 1]
  const rawGrowth = weeklyComparison ? ((weeklyComparison.thisWeek - weeklyComparison.lastWeek) / (weeklyComparison.lastWeek || 1) * 100) : 0;
  const growth = Math.min(Math.max(parseFloat(rawGrowth), -100), 100).toFixed(1);

  const peakTime = peak?.length > 0 ? [...peak].sort((a, b) => b.count - a.count)[0]?.hourLabel : 'N/A';
  const peakDayName = peakDays?.length > 0 ? [...peakDays].sort((a, b) => b.count - a.count)[0]?.day : 'N/A';
  const overloaded = doctors?.filter(d => d.utilization > 80).length || 0;

  // Prepare data for the new Circle Chart[cite: 1]
  const radialData = doctors?.slice(0, 5).map((doc, idx) => ({
    name: doc.name,
    uv: parseFloat(safeRate(doc.utilization)),
    fill: ['#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#0f172a'][idx % 5]
  }));


  // Find the doctor with the highest rating from the existing doctors list
  const topRatedDr = dashboard?.doctors?.length > 0
    ? [...dashboard.doctors].sort((a, b) => b.rating - a.rating)[0]
    : null;

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-white font-black text-emerald-600 tracking-tighter text-2xl animate-pulse">
      SYNCHRONIZING CuraAI DATA...
    </div>
  );

  const generatePremiumReport = () => {
    // Use the data from your AdminContext
    const reportDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  
    const element = document.createElement('div');
    element.innerHTML = `
      <div style="padding: 40px; font-family: 'Inter', 'Helvetica', sans-serif; color: #0f172a;">
        
        <!-- PREMIUM HEADER -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #34d399; padding-bottom: 20px; margin-bottom: 30px;">
          <div>
            <h1 style="font-size: 32px; font-weight: 900; margin: 0; color: #111816; letter-spacing: -1px;">
              CURAAI <span style="color: #34d399;">CORE</span>
            </h1>
            <p style="font-size: 10px; font-weight: 800; color: #64748b; margin: 5px 0 0 0; text-transform: uppercase; letter-spacing: 3px;">
              System Performance Intelligence
            </p>
          </div>
          <div style="text-align: right;">
            <p style="margin: 0; font-size: 12px; font-weight: 800; color: #111816;">REF: #CURA-${Math.floor(1000 + Math.random() * 9000)}</p>
            <p style="margin: 0; font-size: 11px; color: #64748b;">Generated: ${reportDate}</p>
          </div>
        </div>
  
        <!-- KPI GRID (5 COLUMNS) -->
        <h2 style="font-size: 12px; text-transform: uppercase; color: #111816; margin-bottom: 15px; font-weight: 900; letter-spacing: 1px;">
          Key Performance Indicators (${range.toUpperCase()})
        </h2>
        
        <div style="display: flex; gap: 10px; margin-bottom: 40px;">
          <!-- Total Bookings -->
          <div style="flex: 1; background: #ecfdf5; border: 1px solid #d1fae5; padding: 15px; border-radius: 16px; text-align: center;">
            <p style="font-size: 9px; font-weight: 800; color: #059669; text-transform: uppercase; margin: 0;">Total Bookings</p>
            <div style="font-size: 20px; font-weight: 900; color: #064e3b; margin-top: 5px;">${kpis?.totalInPeriod || 0}</div>
          </div>
  
          <!-- Complete -->
          <div style="flex: 1; background: #ecfdf5; border: 1px solid #d1fae5; padding: 15px; border-radius: 16px; text-align: center;">
            <p style="font-size: 9px; font-weight: 800; color: #059669; text-transform: uppercase; margin: 0;">Completed</p>
            <div style="font-size: 20px; font-weight: 900; color: #064e3b; margin-top: 5px;">${kpis?.completionRate || 0}%</div>
          </div>
  
          <!-- Cancelled -->
          <div style="flex: 1; background: #fffbeb; border: 1px solid #fef3c7; padding: 15px; border-radius: 16px; text-align: center;">
            <p style="font-size: 9px; font-weight: 800; color: #d97706; text-transform: uppercase; margin: 0;">Cancelled</p>
            <div style="font-size: 20px; font-weight: 900; color: #78350f; margin-top: 5px;">${kpis?.cancellationRate || 0}%</div>
          </div>
  
          <!-- Doctors -->
          <div style="flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 16px; text-align: center;">
            <p style="font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase; margin: 0;">Active Doctors</p>
            <div style="font-size: 20px; font-weight: 900; color: #1e293b; margin-top: 5px;">${overview?.doctors}</div>
          </div>
  
          <!-- Patients -->
          <div style="flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; padding: 15px; border-radius: 16px; text-align: center;">
            <p style="font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase; margin: 0;">Total Patients</p>
            <div style="font-size: 20px; font-weight: 900; color: #1e293b; margin-top: 5px;">${overview?.patients}</div>
          </div>
        </div>
  
        <!-- DOCTOR PERFORMANCE TABLE -->
        <h2 style="font-size: 12px; text-transform: uppercase; color: #111816; margin-bottom: 15px; font-weight: 900; border-left: 4px solid #34d399; padding-left: 10px;">
          Specialist Performance Data
        </h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
          <thead>
            <tr style="text-align: left; background: #f8fafc;">
              <th style="padding: 12px; border-bottom: 2px solid #e2e8f0;">Specialist</th>
              <th style="padding: 12px; border-bottom: 2px solid #e2e8f0;">Total Appointments</th>
              <th style="padding: 12px; border-bottom: 2px solid #e2e8f0;">Avg Rating</th>
              <th style="padding: 12px; border-bottom: 2px solid #e2e8f0;">Cancellation Rate</th>
               <th style="padding: 12px; border-bottom: 2px solid #e2e8f0;">Operational Status</th>
            </tr>
          </thead>
          <tbody>
          ${doctors?.map(doc => {
            const isTopPerformer = doc.rating >= 4.5;
            
            // Corrected badge styles: added padding, border-radius, and font-size
            const badgeStyle = isTopPerformer 
                ? "background-color: #d1fae5; color: #047857; border: 1px solid #10b981;" 
                : "background-color: #f1f5f9; color: #64748b; border: 1px solid #e2e8f0;";
            
            const badgeLabel = isTopPerformer ? "TOP PERFORMER" : "STANDARD";
        
            return `
              <tr>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9; font-weight: 700; color: #111816;">${doc.name}</td>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9; color: #64748b;">${doc.totalAppointments} Visits</td>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9; color: #d97706; font-weight: 700;">★ ${doc.rating}</td>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9; font-weight: 700; color: ${doc.cancelRate > 20 ? '#ef4444' : '#64748b'}">
                    ${doc.cancelRate}%
                </td>
                <td style="padding: 12px; border-bottom: 1px solid #f1f5f9; text-align: left;">
                    <span style="
                        display: inline-block;
                        padding: 4px 12px;
                        border-radius: 9999px;
                        font-size: 8px;
                        font-weight: 900;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        ${badgeStyle}
                    ">
                        ${badgeLabel}
                    </span>
                </td>
              </tr>`;
        }).join('')}
          </tbody>
        </table>
  
        <!-- FOOTER -->
        <div style="margin-top: 80px; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 20px;">
          <p style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">
            This is an official document of the CuraAi Community Management.
            <br/>© 2026 CURAAI CORE • SECURE DATA AUDIT
          </p>
        </div>
      </div>
    `;
  
    const opt = {
      margin: 0,
      filename: 'CURA AI REPORT.pdf', // Set exact filename here
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
  
    html2pdf().set(opt).from(element).save();
  };


  return (
    <div className="min-h-screen ">

      {/* 1. HEADER & FILTER (STRICTLY PRESERVED)[cite: 1] */}
      {/* 1. HEADER & FILTER (UPDATED FOR MONTH DEFAULT) */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-6">
  <div>
    <h1 className="text-4xl font-black text-slate-900 tracking-tight flex items-center gap-3">
      <Activity className="text-emerald-500" size={36} />
      CURAAI <span className="text-emerald-500 italic">CORE</span>
    </h1>
    <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-1">
      Medical Performance Command
    </p>
  </div>

  {/* Control Actions Panel */}
  <div className="flex items-center gap-3 w-full lg:w-auto self-stretch lg:self-auto justify-between lg:justify-end">
    {/* Filter Toggle */}
    <div className="flex bg-white shadow-sm border border-slate-200 rounded-2xl p-1.5">
      {['all', 'month', 'week', 'day'].map((r) => (
        <button
          key={r}
          onClick={() => setRange(r)}
          className={`px-8 py-2.5 rounded-xl text-xs font-black transition-all ${
            range === r
              ? 'bg-slate-900 text-white shadow-lg' // Active Style
              : 'text-slate-400 hover:text-emerald-600' // Inactive Style
          }`}
        >
          {r === 'month' ? 'LAST 30 DAYS' : r.toUpperCase()}
        </button>
      ))}
    </div>

    {/* Premium Download Action Button */}
    <button
      onClick={generatePremiumReport}
      className="flex items-center gap-2 bg-white border border-slate-200 shadow-sm hover:border-emerald-500 text-slate-800 hover:text-emerald-600 px-5 py-3 rounded-2xl text-xs font-black transition-all active:scale-95 duration-150"
      title="Download Premium Report"
    >
      <Download size={16} className="stroke-[3]" />
      <span className="hidden sm:inline">REPORT</span>
    </button>
  </div>
</div>

      {/* 2. STRATEGY BAR */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Box 1: Dynamic Top Specialist */}
        <div className="bg-emerald-600 text-white p-5 rounded-[2rem] shadow-lg flex items-center gap-4">
          <div className="bg-white/20 p-3 rounded-2xl">
            <Star size={20} fill="white" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase opacity-70 tracking-widest">Highest Rated</p>
            <p className="text-lg font-black">
              {topRatedDr ? `${topRatedDr.name}` : "No Ratings"}
            </p>
            {topRatedDr && (
              <p className="text-[10px] font-bold bg-white/20 inline-block px-2 py-0.5 rounded-full mt-1">
                {topRatedDr.rating} Rating
              </p>
            )}
          </div>
        </div>

        {/* Box 2: Peak Hour (Hard Count) */}
        <div className="bg-white border border-slate-200 p-5 rounded-[2rem] flex items-center gap-4 shadow-sm">
          <div className="bg-slate-100 p-3 rounded-2xl text-slate-600"><Clock size={20} /></div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Busiest Time</p>
            <p className="text-lg font-black text-slate-800">{peakTime}</p>
          </div>
        </div>

        {/* Box 3: Total Completed Visits */}
        <div className="bg-white border border-slate-200 p-5 rounded-[2rem] flex items-center gap-4 shadow-sm">
          <div className="bg-slate-100 p-3 rounded-2xl text-slate-600"><Calendar size={20} /></div>
          <div>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Busiest Workday</p>
            <p className="text-lg font-black text-slate-800">{peakDayName}</p>
          </div>
        </div>

        {/* Box 4: Total Revenue/Action Items (Example: Flagging high cancel rates) */}
        <div className="bg-amber-50 border border-amber-100 p-5 rounded-[2rem] flex items-center gap-4 shadow-sm">
          <div className="bg-amber-500 p-3 rounded-2xl text-white"><AlertTriangle size={20} /></div>
          <div>
            <p className="text-[10px] font-black uppercase text-amber-600 tracking-widest">Action Required</p>
            <p className="text-lg font-black text-amber-900">{doctors?.filter(d => d.cancelRate > 15).length} High-Cancel Drs</p>
          </div>
        </div>
      </div>


      {/* 3. KPI ROW (LOGICAL BOUNDS APPLIED)[cite: 1] */}
      {/* In your KPI Row section */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <KPIBox label="Total Bookings" val={kpis?.totalInPeriod} icon={<Calendar />} color="text-emerald-600" bg="bg-emerald-50" />
        <KPIBox label="Complete app %" val={`${kpis?.completionRate}%`} icon={<ShieldCheck />} color="text-emerald-600" bg="bg-emerald-50" />
        <KPIBox label="Cancel app %" val={`${kpis?.cancellationRate}%`} icon={<AlertTriangle />} color="text-amber-600" bg="bg-amber-50" />
        {/* Ensure you use these exact keys from your SQL AS statements */}
        <KPIBox
          label="Total Doctors"
          val={overview?.doctors || 0}
          icon={<Stethoscope />}
          color="text-slate-600"
          bg="bg-slate-100"
        />

        <KPIBox
          label="Total Patients"
          val={overview?.patients} // This must match the SQL alias
          icon={<Users />}
          color="text-slate-600"
          bg="bg-slate-100"
        />
      </div>

      {/* 4. PRIMARY TRENDS (CLARIFIED LABELS)[cite: 1] */}
      <div className="bg-white p-8 rounded-[3rem] border border-slate-200 mb-8 shadow-sm">
  <div className="flex justify-between items-center mb-7">
    <h3 className="font-black text-xl flex items-center gap-3 uppercase tracking-tighter">
      <TrendingUp className="text-emerald-500" /> Booking Volume Analysis
    </h3>
    <div className="flex gap-4 text-[10px] font-black uppercase">
      <span className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-emerald-500" />
        Scheduled Appointments (Only)
      </span>
      <span className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-slate-900" />
        Completed Visits
      </span>
    </div>
  </div>

  <div className="h-[410px] overflow-x-auto overflow-y-hidden custom-scrollbar">
    <div style={{
      minWidth: range === 'all' ? '2000px' : range === 'month' ? '1200px' : '100%',
      height: '100%'
    }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={trends} margin={{ top: 20, right: 40, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />

          <XAxis
  dataKey="label"
  fontSize={11}
  fontWeight="bold"
  axisLine={false}
  tickLine={false}
  dy={10}
  // This skips labels so 30 days don't overlap (Shows every 3rd day)
  interval={range === 'month' ? 2 : 0} 
/>
          <YAxis fontSize={11} fontWeight="bold" axisLine={false} tickLine={false} dx={-10} />

          <Tooltip
            contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}
          />

          <Line
            name="Scheduled"
            type="monotone"
            dataKey="total"
            stroke="#10b981"
            strokeWidth={5}
            dot={{ r: 6, fill: '#10b981', strokeWidth: 3, stroke: '#fff' }}
          />

          <Line
            name="Completed"
            type="monotone"
            dataKey="completed"
            stroke="#0f172a"
            strokeWidth={3}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
</div>
      {/* 5. DATA GRID (DETAILED LABELS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
          <h4 className="font-black text-sm uppercase tracking-widest mb-6 flex items-center gap-2 text-slate-400">
            <Clock size={16} /> Daily Peak Times (Patient Admissions)
          </h4>

          {/* Step 1: Wrapper with horizontal scroll enabled */}
          <div className="h-[300px] overflow-x-auto overflow-y-hidden custom-scrollbar">

            {/* Step 2: Set a minimum width (e.g., 800px or 1000px) so the bars don't get too thin */}
            <div style={{ minWidth: '1000px', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={peak} margin={{ bottom: 10 }}>
                  <XAxis
                    dataKey="hourLabel"
                    fontSize={10}
                    fontWeight="bold"
                    axisLine={false}
                    tickLine={false}
                    interval={0} // Ensures every hour (01:00, 02:00, etc.) is visible
                  />
                  <YAxis fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f8fafc' }} />
                  <Bar
                    name="Patient Admissions"
                    dataKey="count"
                    fill="#10b981"
                    radius={[10, 10, 0, 0]}
                    barSize={40} // Sets a fixed width for the bars so they look consistent
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
          <h4 className="font-black text-sm uppercase tracking-widest mb-6 flex items-center gap-2 text-slate-400">
            <Calendar size={16} /> Weekly Patient Distribution
          </h4>

          <div className="h-[300px] overflow-x-auto overflow-y-hidden custom-scrollbar">
            {/* I reduced minWidth to 700px so it's not "too much space" but still scrollable */}
            <div style={{ minWidth: '700px', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                {/* Step 1: Added left: 20 and right: 20 margin so the text isn't cut off */}
                <AreaChart
                  data={peakDays}
                  margin={{ top: 10, right: 30, left: 20, bottom: 20 }}
                >
                  <XAxis
                    dataKey="day"
                    fontSize={10}
                    fontWeight="bold"
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    dy={10} // Moves the text down slightly away from the line
                  />
                  {/* Step 2: Hide YAxis but keep the space so the graph doesn't hit the wall */}
                  <YAxis hide={true} padding={{ top: 20, bottom: 10 }} />

                  <Tooltip />
                  <Area
                    name="Daily Volume"
                    type="monotone"
                    dataKey="count"
                    stroke="#8b5cf6"
                    fill="#f5f3ff"
                    strokeWidth={4}

                    animationDuration={1000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* APPOINTMENT HEALTH PIE CHART */}
        {/* APPOINTMENT HEALTH (PIE CHART) */}
        {/* APPOINTMENT HEALTH (PIE CHART) */}
        {/* DYNAMIC APPOINTMENT HEALTH (PIE CHART) */}
        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
          <h4 className="font-black text-sm uppercase tracking-widest mb-6 flex items-center gap-2 text-slate-400">
            <ShieldCheck size={16} /> Appointment Health
          </h4>

          {/* Step 1: Wrapper to allow scrolling if the content inside is too big */}
          <div className="h-[300px] overflow-x-auto overflow-y-hidden custom-scrollbar">

            {/* Step 2: Set a fixed width (e.g., 500px) so the Pie Chart stays centered and roomy */}
            <div style={{ minWidth: '500px', height: '100%', margin: '0 auto' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      {
                        name: 'Completed',
                        value: Math.round(parseFloat(kpis?.completionRate || 0))
                      },
                      {
                        name: 'Cancelled',
                        value: Math.round(parseFloat(kpis?.cancellationRate || 0))
                      }
                    ]}
                    cx="50%"
                    cy="45%" // Slightly raised to make room for the legend
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#10b981" stroke="none" />
                    <Cell fill="#ef4444" stroke="none" />
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                    formatter={(value) => `${Math.round(value)}%`}
                  />
                  {/* Step 3: Legend inside the scrollable area */}
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        {/* Specialist Load variance preserved */}
        <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
          <h4 className="font-black text-sm uppercase tracking-widest mb-6 flex items-center gap-2 text-slate-400">
            <Activity size={16} /> Specialist Workload Distribution
          </h4>

          <div className="h-[300px] overflow-x-auto overflow-y-hidden custom-scrollbar">
            <div style={{ width: '1500px', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={doctors?.map(d => ({
                    name: d.name.includes(' ') ? d.name.split(' ')[1] : d.name,
                    appointments: parseInt(d.totalAppointments) || 0
                  }))}
                  /* FIX: Added left and right margins so the first/last names aren't "eaten" */
                  margin={{ top: 10, right: 40, left: 40, bottom: 40 }}
                >
                  <defs>
                    <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <XAxis
                    dataKey="name"
                    fontSize={10}
                    fontWeight="bold"
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    angle={-30}
                    textAnchor="end"
                    /* FIX: dy adds vertical space so the slanted text doesn't hit the axis line */
                    dy={10}
                  />

                  {/* Added padding to YAxis so the graph peaks don't touch the top ceiling */}
                  <YAxis hide domain={[0, 'dataMax + 2']} padding={{ top: 20 }} />

                  <Tooltip
                    cursor={{ stroke: '#10b981', strokeWidth: 2 }}
                    contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                    formatter={(value) => [`${value} Patients`, 'Volume']}
                  />
                  <Area
                    type="monotone"
                    dataKey="appointments"
                    stroke="#10b981"
                    strokeWidth={4}
                    fillOpacity={1}
                    fill="url(#colorLoad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 6. SPECIALIST PERFORMANCE TABLE (ENHANCED)*/}
      <div className="bg-white rounded-[3rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-10 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <h3 className="text-2xl font-black tracking-tight uppercase">Medical Staff Efficiency</h3>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search by specialist..."
              className="w-full pl-12 pr-6 py-4 bg-slate-50 rounded-2xl border-none font-bold text-sm focus:ring-2 focus:ring-emerald-500"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-400 text-[11px] font-black uppercase tracking-[0.2em] border-b border-slate-50">
                <th className="px-10 py-6 text-center">Specialist</th>
                <th className="px-10 py-6">Rating</th>
                <th className="px-10 py-6">Appointments</th>
                <th className="px-10 py-6 text-red-400">Cancel Rate</th>

                <th className="px-10 py-6 text-right">Operational Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">

              {doctors?.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase())).map((doc, idx) => {
                const cancelRate = parseFloat(doc.cancelRate || 0);
                const rating = parseFloat(doc.rating || 0);

                return (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-10 py-6 font-black text-slate-800 text-lg">{doc.name}</td>
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-2 text-amber-500 font-black">
                        <Star size={16} fill="currentColor" /> {doc.rating}
                      </div>
                    </td>
                    <td className="px-10 py-6 font-bold text-slate-500">{doc.totalAppointments} Visits</td>
                    <td className="px-10 py-6">
                      <span className={`font-bold ${cancelRate > 20 ? 'text-red-500' : 'text-emerald-500'}`}>
                        {cancelRate}%
                      </span>
                    </td>
                    <td className="px-10 py-6 text-right">
                      {rating >= 4.5 ? (
                        <span className="bg-emerald-100 text-emerald-700 px-4 py-1 rounded-full text-[10px] font-black uppercase">Top Performer</span>
                      ) : (
                        <span className="bg-slate-100 text-slate-500 px-4 py-1 rounded-full text-[10px] font-black uppercase">Standard</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// HELPER COMPONENT (STRICTLY PRESERVED)[cite: 1]
const KPIBox = ({ label, val, icon, color, bg }) => (
  <div className="bg-white border border-slate-200 p-6 rounded-[2.5rem] shadow-sm">
    <div className={`w-12 h-12 rounded-2xl ${bg} ${color} flex items-center justify-center mb-4`}>
      {icon}
    </div>
    <h4 className="text-2xl font-black text-slate-800 tracking-tighter">{val || 0}</h4>
    <p className="text-[10px] uppercase font-black text-slate-400 tracking-[0.1em]">{label}</p>
  </div>
);

export default AdminDashboard;