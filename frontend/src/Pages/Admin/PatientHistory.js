import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import html2pdf from 'html2pdf.js';
import { FileText, Download, User, Calendar, Trash2, Loader2 } from 'lucide-react';

const PatientHistory = () => {
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const reportRef = useRef();

    useEffect(() => {
        const fetchRecords = async () => {
            try {
                const res = await axios.get('http://localhost:5000/admin/patient-appointments');
                const data = res.data;
                setPatients(data);
                
                if (data && data.length > 0) {
                    setSelectedPatient(data[0]);
                }
            } catch (err) {
                console.error("Error fetching patient records:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchRecords();
    }, []);

    const handleDownloadPDF = () => {
        if (!selectedPatient) return;
        const element = reportRef.current;
        const opt = {
            margin: [10, 10],
            filename: `Medical_Report_${selectedPatient.name.replace(/\s+/g, '_')}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, letterRendering: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().set(opt).from(element).save();
    };

    // 1. SHOW LOADING STATE
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                    <p className="text-slate-500 font-medium">Fetching clinical records...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen ">
            <div className="mx-auto">
                
                {/* --- HEADER --- */}
                <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="h-1.5 w-8 bg-emerald-500 rounded-full"></span>
                            <span className="text-emerald-600 font-bold text-xs uppercase tracking-widest">Admin Dashboard</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold text-slate-800">
                            Patient <span className="text-slate-400 font-light">History</span>
                        </h1>
                    </div>

                    {selectedPatient && (
                        <button
                            onClick={handleDownloadPDF}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-200"
                        >
                            <Download size={18} />
                            <span>Download PDF Report</span>
                        </button>
                    )}
                </header>

                {/* --- SELECTION PANEL --- */}
                <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-6 mb-8">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <div className="flex-1 space-y-2">
                            <label className="flex items-center gap-2 text-slate-700 font-semibold text-sm">
                                <User size={16} className="text-emerald-500" />
                                Select Patient Profile
                            </label>
                            <select 
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-600 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all cursor-pointer"
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setSelectedPatient(patients.find(p => p.id.toString() === val) || null);
                                }}
                                value={selectedPatient?.id || ""}
                            >
                                {patients.length === 0 && <option value="">No patients found</option>}
                                {patients.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                        
                        {selectedPatient && (
                            <button 
                                onClick={() => setSelectedPatient(null)}
                                className="text-slate-400 hover:text-rose-500 font-medium text-sm flex items-center gap-1 px-4 mt-6 md:mt-0"
                            >
                                <Trash2 size={16} />
                                Reset View
                            </button>
                        )}
                    </div>
                </div>

                {/* --- REPORT AREA --- */}
                <div>
                    {!selectedPatient ? (
                        <div className="flex flex-col items-center justify-center py-32 border-4 border-dashed border-slate-200 rounded-[40px] bg-white">
                            <div className="bg-slate-100 p-8 rounded-full mb-6">
                                <FileText size={48} className="text-slate-300" />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-400">No Patient Selected</h2>
                            <p className="text-slate-400 font-medium">Please choose a user to generate the clinical history.</p>
                        </div>
                    ) : (
                        <div ref={reportRef} className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200">
                            {/* PDF Header */}
                            <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-8 py-6 text-white flex justify-between items-center">
                                <div className="space-y-1">
                                    <p className="text-emerald-100 font-bold uppercase tracking-widest text-xs">Clinical Record</p>
                                    <h2 className="text-3xl font-bold">{selectedPatient.name}</h2>
                                </div>
                                <div className="text-right hidden sm:block border-l border-emerald-400/30 pl-8">
                                    <p className="text-emerald-100 text-[10px] font-bold uppercase mb-1">Generated Date</p>
                                    <p className="text-xl font-semibold">{new Date().toLocaleDateString()}</p>
                                </div>
                            </div>

                            <div className="p-8 lg:p-10">
                                <div className="space-y-6">
                                    {selectedPatient.appointments?.map((app) => (
                                        <div key={app.AppointmentID} className="bg-slate-50 border border-slate-100 rounded-2xl p-6 hover:shadow-md transition-shadow">
                                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                                <div>
                                                    <p className="text-slate-400 font-bold text-[10px] uppercase mb-1">Visit Date</p>
                                                    <div className="flex items-center gap-2 text-slate-800 font-bold">
                                                        <Calendar size={14} className="text-emerald-500" />
                                                        {app.Date?.split('T')[0]} 
                                                    </div>
                                                    <p className="text-slate-500 text-sm">{app.StartTime}</p>
                                                </div>

                                                <div className="md:border-l md:pl-6 border-slate-200">
                                                    <p className="text-slate-400 font-bold text-[10px] uppercase mb-1">Practitioner</p>
                                                    <p className="font-semibold text-slate-800">Dr. {app.dfname} {app.dlname}</p>
                                                    <p className="text-emerald-600 text-xs font-bold">{app.DepartmentName}</p>
                                                </div>

                                                <div className="md:border-l md:pl-6 border-slate-200 md:col-span-1">
                                                    <p className="text-slate-400 font-bold text-[10px] uppercase mb-1">Diagnosis</p>
                                                    <p className="text-slate-800 font-semibold text-sm mb-1">{app.Title}</p>
                                                    <p className="text-slate-500 text-xs italic">
                                                        {app.FinalDiagnosis || "N/A"}
                                                    </p>
                                                </div>

                                                <div className="md:border-l md:pl-6 border-slate-200 text-right">
                                                    <p className="text-slate-400 font-bold text-[10px] uppercase mb-1">Fee</p>
                                                    <p className="text-xl font-bold text-slate-800">${app.Amount}</p>
                                                    <span className={`inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${app.PaymentStatus === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                                        {app.PaymentStatus}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-12 pt-6 border-t border-slate-100 text-center">
                                    <p className="text-slate-400 font-semibold text-[10px] uppercase tracking-widest">
                                        End of Medical Report — CuraAI
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PatientHistory;