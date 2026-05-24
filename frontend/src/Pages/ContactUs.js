import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, Loader2, Sparkles, Globe } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const ContactUs = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post("http://localhost:5000/contact", formData);
            if (response.data.success) {
                toast.success("Message sent!");
                setFormData({ name: '', email: '', subject: '', message: '' });
            }
        } catch (error) {
            toast.error("Failed to send message.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pt-10 pb-20 px-4 md:px-8 min-h-screen flex flex-col items-center justify-center ">

            {/* MAIN INTERFACE CARD */}
            <div className="max-w-6xl w-full bg-white rounded-[3.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col lg:flex-row border border-slate-100 relative">

                {/* LEFT SIDE: INFO & DESCRIPTION BOX */}
                {/* --- 1. LEFT SIDE: INFO & DESCRIPTION BOX (Updated with Gradient) --- */}
                <div className="lg:w-[40%] p-10 md:p-14 relative flex flex-col justify-between overflow-hidden border-r border-slate-50">

                    {/* --- NEW GRADIENT BACKGROUND: Replaced the 'Grid Pattern' --- */}
                    <div className="absolute inset-0 z-0 bg-white" /> {/* Base White */}

                    {/* Soft Emerald Glow */}
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#34d399]/20 blur-[100px] rounded-full -mr-32 -mt-32 z-0" />

                    {/* Secondary Deeper Emerald Glow for Depth */}
                    <div className="absolute top-10 right-10 w-[200px] h-[200px] bg-emerald-100/30 blur-[60px] rounded-full -z-0" />

                    {/* Subtle Radial Gradient Overlay to Blend */}
                    <div className="absolute inset-0 z-0 bg-gradient-radial from-transparent to-white/90" />
                    {/* ---------------------------------------------------------------------- */}

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-100 text-[#34d399] text-[9px] font-black uppercase tracking-[0.2em] mb-6">
                            <Sparkles size={10} /> Support Center
                        </div>

                        <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter mb-6 leading-none">
                            Get in <span className="text-[#34d399]">Touch.</span>
                        </h2>

                        <p className="text-slate-500 font-medium text-sm leading-relaxed mb-12 max-w-sm">
                            Have questions about HealthRefined? Our specialized team is ready to guide you through our AI infrastructure and patient care pathways.
                        </p>

                        <div className="space-y-8">
                            {[
                                { icon: Mail, label: 'Email Support', value: 'cura.ai2026@gmail.com' },
                                { icon: Phone, label: 'Contact Phone', value: '+961 70 000 000' },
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
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active System Status: 99.9%</span>
                        </div>
                    </div>
                </div>
                {/* ------------------------------------------------------------- */}

                {/* RIGHT SIDE: CLEAN FORM */}
                <div className="lg:w-[60%] p-10 md:p-16 bg-white">
                    <form onSubmit={handleSubmit} className="space-y-7">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                            <div className="space-y-2.5">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                                <input name="name" value={formData.name} onChange={handleChange} type="text" required placeholder="Enter name"
                                    className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-[#34d399]/5 focus:border-[#34d399] outline-none transition-all placeholder:text-slate-300" />
                            </div>
                            <div className="space-y-2.5">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                                <input name="email" value={formData.email} onChange={handleChange} type="email" required placeholder="name@email.com"
                                    className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-[#34d399]/5 focus:border-[#34d399] outline-none transition-all placeholder:text-slate-300" />
                            </div>
                        </div>

                        <div className="space-y-2.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Inquiry Subject</label>
                            <input name="subject" value={formData.subject} onChange={handleChange} type="text" required placeholder="What are you looking for?"
                                className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-[#34d399]/5 focus:border-[#34d399] outline-none transition-all placeholder:text-slate-300" />
                        </div>

                        <div className="space-y-2.5">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Message Detail</label>
                            <textarea name="message" value={formData.message} onChange={handleChange} rows="4" required placeholder="How can we assist you today?"
                                className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-[#34d399]/5 focus:border-[#34d399] outline-none transition-all resize-none placeholder:text-slate-300"></textarea>
                        </div>

                        <button type="submit" disabled={loading}
                            className={`w-full py-6 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all ${loading
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    : 'bg-[#111816] text-[#34d399] hover:bg-[#1a2e28] hover:shadow-[0_20px_40px_-10px_rgba(52,211,153,0.2)] active:scale-[0.98]'
                                }`}>
                            {loading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <Send size={16} strokeWidth={2.5} />
                                    Send Message
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ContactUs;