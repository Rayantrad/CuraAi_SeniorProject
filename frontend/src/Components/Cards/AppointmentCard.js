const AppointmentCard = ({ appt, onCancel }) => {
    const [isRxOpen, setIsRxOpen] = React.useState(false);

    // Status styling
    const getStatusStyle = (status) => {
        if (status === 'Upcoming') return "bg-emerald-50 text-emerald-500 border-emerald-100";
        if (status === 'Completed') return "bg-blue-50 text-blue-500 border-blue-100";
        return "bg-red-50 text-red-400 border-red-100";
    };

    return (
        <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
            <div className="flex flex-col md:flex-row gap-10 items-center">
                
                {/* Doctor Avatar & Status */}
                <div className="relative">
                    <img src={`http://localhost:5000${appt.DoctorPhoto}`} className="w-24 h-24 rounded-[2rem] object-cover shadow-lg" />
                    <span className={`absolute -bottom-2 -right-2 px-3 py-1 rounded-full text-[8px] font-black border uppercase ${getStatusStyle(appt.Status)}`}>
                        {appt.Status}
                    </span>
                </div>

                {/* Core Info */}
                <div className="flex-1 space-y-2">
                    <h3 className="text-2xl font-black text-slate-900 italic">Dr. {appt.DoctorName}</h3>
                    <p className="text-xs font-bold text-primary uppercase tracking-widest">{appt.Specialization}</p>
                    <div className="flex gap-4 pt-2">
                        <div className="flex items-center gap-2 text-slate-400"><MdEventNote size={14}/> <span className="text-[10px] font-bold">{new Date(appt.Date).toDateString()}</span></div>
                        <div className="flex items-center gap-2 text-slate-400"><MdAccessTime size={14}/> <span className="text-[10px] font-bold">{appt.StartTime}</span></div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-3 min-w-[200px]">
                    {appt.Status === 'Completed' && (
                        <button 
                            onClick={() => setIsRxOpen(true)}
                            className="w-full py-4 bg-primary text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-primary/20"
                        >
                            View Prescription
                        </button>
                    )}
                    
                    {appt.Status === 'Upcoming' && (
                        <button 
                            onClick={() => onCancel(appt.AppointmentID)}
                            className="w-full py-4 bg-slate-100 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-red-50 hover:text-red-500 transition-all"
                        >
                            Cancel (24h)
                        </button>
                    )}
                </div>
            </div>

            <PrescriptionModal 
                isOpen={isRxOpen} 
                onClose={() => setIsRxOpen(false)} 
                appt={appt} 
            />
        </div>
    );
};