import React, { useState } from 'react';
import { Mail, Phone, Send, Loader2, Sparkles, Globe, User, ShieldCheck, MessageSquareText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

// 1. IMPORT YOUR AUTH CONTEXT HOOK HERE
// (Adjust the relative file path '../../context/AuthContext' to match where your auth file is located)
import { useAuth } from '../../Context/UserContext';

const AuthenticatedContact = () => {
    // 2. EXTRACT THE LOGGED-IN USER OBJECT DIRECTLY
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);

    // Safeguards in case user context isn't fully initialized yet
    const clientNamePlaceholder = user?.Username || "Active Account";
    const clientEmailPlaceholder = user?.Email || "Encrypted Session Email";
    const clientRolePlaceholder = user?.Role || "Verified User";

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Block submission if there is no active session profile
        if (!user || !user.UserID) {
            toast.error("Authentication session expired. Please log back in.");
            return;
        }

        setLoading(true);
        try {
            // Pull tracking properties directly from the useAuth hook state structure
            const payload = {
                userId: user.UserID,
                role: user.Role,
                subject: formData.subject,
                message: formData.message
            };

            const response = await axios.post("http://localhost:5000/contact-auth", payload);

            if (response.data.success) {
                toast.success("Support ticket dispatched safely!");
                setFormData({ subject: '', message: '' });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to route support message.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pt-10 pb-20 px-4 md:px-8 min-h-screen flex flex-col items-center justify-center">

            {/* MAIN INTERFACE CARD */}
            <div className="max-w-6xl w-full bg-white rounded-[3.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col lg:flex-row border border-slate-100 relative">

                {/* LEFT SIDE: SYSTEM INFO & UTILITIES */}
                <div className="lg:w-[40%] p-10 md:p-14 relative flex flex-col justify-between overflow-hidden border-r border-slate-50">
                    <div className="absolute inset-0 z-0 bg-white" />

                    {/* Glowing Emerald Brand Elements */}
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#34d399]/20 blur-[100px] rounded-full -mr-32 -mt-32 z-0" />
                    <div className="absolute top-10 right-10 w-[200px] h-[200px] bg-emerald-100/30 blur-[60px] rounded-full z-0" />
                    <div className="absolute inset-0 z-0 bg-gradient-radial from-transparent to-white/90" />

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-100 text-[#34d399] text-[9px] font-black uppercase tracking-[0.2em] mb-6">
                            <Sparkles size={10} /> Priority Portal
                        </div>

                        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-6 leading-none">
                            Priority <span className="text-[#34d399]">Support.</span>
                        </h2>

                        <p className="text-slate-500 font-medium text-sm leading-relaxed mb-12 max-w-sm">
                            Your account is securely connected. Send your question directly to our support team, and we will get back to you as soon as possible.
                        </p>

                        <div className="space-y-8">
                            {[
                                { icon: Mail, label: 'Priority Support', value: 'cura.ai2026@gmail.com' },
                                { icon: Phone, label: 'Hotline Assistance', value: '+961 70 000 000' },
                                { icon: Globe, label: 'Service Scope', value: 'Online Global Services' }
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-center gap-5 group cursor-pointer relative">
                                    <div className="absolute -left-10 h-10 w-1 bg-[#34d399] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 z-20" />
                                    <div className="size-11 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center text-[#34d399] group-hover:scale-110 group-hover:shadow-[0_0_20px_rgba(52,211,153,0.2)] transition-all duration-500">
                                        <item.icon size={18} />
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{item.label}</p>
                                        <p className="text-slate-700 font-bold text-sm tracking-tight">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-16 pt-8 border-t border-emerald-100/50 relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="size-2 rounded-full bg-[#34d399] animate-pulse" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Secure Client-To-Server Encryption</span>
                        </div>
                    </div>
                </div>

                {/* RIGHT SIDE: AUTHENTICATED SMART FORM */}
                <div className="lg:w-[60%] p-10 md:p-16 bg-white flex flex-col justify-center">

                    {/* INTERNAL ACCOUNT CHIP - Automatically loads context */}
                    <div className="mb-8 p-5 bg-slate-50 border border-slate-100/80 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="size-12 rounded-2xl bg-[#34d399]/10 text-[#34d399] flex items-center justify-center">
                                <User size={22} />
                            </div>
                            <div>
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Logged In As</span>
                                <h4 className="text-base font-black text-slate-800 tracking-tight">{clientNamePlaceholder}</h4>
                                <p className="text-xs font-medium text-slate-500">{clientEmailPlaceholder}</p>
                            </div>
                        </div>
                        <div className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1.5 rounded-xl bg-[#111816] text-[#34d399] text-[10px] font-bold uppercase tracking-wider">
                            <ShieldCheck size={13} /> {clientRolePlaceholder}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Inquiry Subject</label>
                            <input
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                type="text"
                                required
                                placeholder="What can we help you with?"
                                className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-[#34d399]/5 focus:border-[#34d399] outline-none transition-all placeholder:text-slate-300"
                            />
                        </div>

                        <div className="space-y-2.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Message Detail</label>
                            <div className="relative">
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    rows="6"
                                    required
                                    placeholder="Provide detailed information regarding your request..."
                                    className="w-full p-5 pt-6 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-[#34d399]/5 focus:border-[#34d399] outline-none transition-all resize-none placeholder:text-slate-300"
                                />
                                <MessageSquareText className="absolute bottom-5 right-5 text-slate-200 pointer-events-none" size={20} />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-6 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all ${loading
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'bg-[#111816] text-[#34d399] hover:bg-[#1a2e28] hover:shadow-[0_20px_40px_-10px_rgba(52,211,153,0.2)] active:scale-[0.98]'
                                }`}
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Dispatching Support...
                                </>
                            ) : (
                                <>
                                    <Send size={16} strokeWidth={2.5} />
                                    Submit Support Ticket
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AuthenticatedContact;