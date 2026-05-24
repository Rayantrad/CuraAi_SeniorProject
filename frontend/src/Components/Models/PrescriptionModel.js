import React from 'react';
import { MdClose, MdPrint, MdMedication, MdEventNote } from 'react-icons/md';

const PrescriptionModal = ({ isOpen, onClose, appt }) => {
    if (!isOpen || !appt) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[150] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-8 bg-slate-50 border-b flex justify-between items-center">
                    <div>
                        <h2 className="text-3xl font-black italic text-slate-900">Rx Prescription</h2>
                        <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">CuraAI Digital Health Record</p>
                    </div>
                    <button onClick={onClose} className="p-3 bg-white shadow-sm rounded-full hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all">
                        <MdClose size={24} />
                    </button>
                </div>

                <div className="p-10 overflow-y-auto space-y-10">
                    {/* Patient & Doctor Context */}
                    <div className="grid grid-cols-2 gap-10 border-b border-slate-100 pb-10">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Doctor Information</p>
                            <p className="text-lg font-bold text-slate-800">Dr. {appt.DoctorName} {appt.DoctorLastName}</p>
                            <p className="text-sm text-primary font-bold">{appt.Specialization}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Appointment Ref</p>
                            <p className="text-lg font-bold text-slate-800">#{appt.AppointmentID}</p>
                            <p className="text-sm text-slate-500 font-bold">{new Date(appt.Date).toLocaleDateString()}</p>
                        </div>
                    </div>

                    {/* Final Diagnosis Section */}
                    <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100">
                        <div className="flex items-center gap-2 mb-2">
                            <MdEventNote className="text-blue-500" />
                            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Final Diagnosis</span>
                        </div>
                        <p className="text-slate-800 font-bold italic">"{appt.FinalDiagnosis || "No diagnosis recorded for this session."}"</p>
                    </div>

                    {/* Medicines List */}
                    <div className="space-y-4">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Prescribed Medications</span>
                        {appt.Medicines.length > 0 ? (
                            appt.Medicines.map((med, idx) => (
                                <div key={idx} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="p-3 bg-white rounded-2xl text-primary shadow-sm"><MdMedication size={20}/></div>
                                        <div>
                                            <p className="text-sm font-black text-slate-900">{med.MedicineName}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">{med.Dosage}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Frequency</p>
                                        <p className="text-xs font-bold text-slate-700">{med.Frequency}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Duration</p>
                                        <p className="text-xs font-bold text-slate-700">{med.StartDate || '—'} to {med.EndDate || '—'}</p>
                                        {med.Notes && <p className="text-[10px] italic text-primary mt-1">Note: {med.Notes}</p>}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center py-10 text-slate-400 font-bold italic">No medications prescribed.</p>
                        )}
                    </div>
                </div>

                <div className="p-8 bg-slate-50 flex justify-center">
                    <button onClick={() => window.print()} className="flex items-center gap-3 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary transition-all shadow-xl">
                        <MdPrint size={18} /> Print Official Copy
                    </button>
                </div>
            </div>
        </div>
    );
};