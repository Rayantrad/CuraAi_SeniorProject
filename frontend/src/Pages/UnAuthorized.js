import React from 'react';
import { ShieldAlert, ArrowLeft, Home, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-white flex items-center justify-center p-6">
            <div className="max-w-md w-full text-center">
                {/* Visual Icon Section */}
                <div className="relative mb-10 flex justify-center">
                    <div className="size-32 bg-slate-50 rounded-[3rem] flex items-center justify-center border border-slate-100">
                        <Lock size={48} className="text-[#111816]" strokeWidth={1.5} />
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-red-500 text-white p-3 rounded-2xl shadow-lg border-4 border-white">
                        <ShieldAlert size={24} />
                    </div>
                </div>

                {/* Text Content */}
                <h1 className="text-4xl font-black text-[#111816] tracking-tighter mb-4 uppercase">
                    Access <span className="text-red-500">Denied</span>
                </h1>
                
                <div className="space-y-4 mb-12">
                    <p className="text-slate-500 font-medium leading-relaxed">
                        You do not have the necessary permissions to view this clinical area. 
                        This section is restricted to <span className="text-[#111816] font-bold">Verified Medical Professionals</span> only.
                    </p>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">
                        Error Code: 403 • Security Protocol Active
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 gap-4">
                    <button 
                        onClick={() => navigate(-1)}
                        className="w-full flex items-center justify-center gap-3 py-5 bg-[#111816] text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                    >
                        <ArrowLeft size={18} />
                        Go Back
                    </button>
                </div>

                {/* Support Link */}
                <p className="mt-12 text-xs text-slate-400 font-bold">
                    If you believe this is an error, please contact <span className="text-[#34d399] cursor-pointer hover:underline">CuraAi Support</span>.
                </p>
            </div>
        </div>
    );
};

export default Unauthorized;