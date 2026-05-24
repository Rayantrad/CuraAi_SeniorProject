import React from 'react';
import {
    Shield, Cpu, Heart, Globe, Sparkles, Layout,
    Calendar, Lock, MessageSquare, Microscope,
    FileText, CreditCard, PieChart, Activity
} from 'lucide-react';
import { Link } from 'react-router-dom';

const AboutUs = () => {
    const features = [
        {
            icon: MessageSquare,
            title: "AI Symptom Chatbot",
            desc: "Instant guidance to identify the right medical specialty based on your symptoms.",
        },
        {
            icon: Calendar,
            title: "24/7 Smart Booking",
            desc: "Manage, reschedule, or cancel appointments anytime with zero clinic wait times.",
        },
        {
            icon: Microscope,
            title: "Smart Matching",
            desc: "Doctor recommendations based on your history, preferences, and clinical needs.",
        },
        {
            icon: CreditCard,
            title: "Fee Transparency",
            desc: "View consultation costs upfront before booking to ensure complete trust.",
        },
        {
            icon: FileText,
            title: "Digital Records",
            desc: "Securely access medical records and download prescriptions in PDF format.",
        },
        {
            icon: PieChart,
            title: "Admin Analytics",
            desc: "Data-driven dashboards for clinics to optimize patient flow and efficiency.",
        }
    ];

    return (
        <div className="min-h-screen  font-sans text-slate-800">

            {/* --- HERO SECTION --- */}
            <section className="relative pt-5 pb-16 px-6">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-gradient-to-b from-emerald-50/50 to-transparent blur-[80px] -z-10" />

                <div className="max-w-4xl mx-auto text-center">
                  

                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 leading-[1.1]">
                        Your Health, <br />
                        <span className="text-[#34d399]">Digitally Integrated.</span>
                    </h1>

                    <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
                        CuraAI is a sophisticated ecosystem designed to bring professional medical coordination and advanced diagnostics directly to your screen.
                    </p>
                </div>
            </section>

            {/* --- FEATURE ECOSYSTEM (Bento Grid Style) --- */}
            <section className="py-6 px-6 max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {features.map((f, i) => (
                        <div key={i} className="group p-8 rounded-[2.5rem] bg-white border border-slate-100 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_40px_-15px_rgba(52,211,153,0.15)] hover:border-emerald-200 transition-all duration-500">
                            <div className="size-14 rounded-2xl bg-emerald-50 text-[#34d399] flex items-center justify-center mb-6 group-hover:bg-[#34d399] group-hover:text-white transition-all duration-500 group-hover:scale-110 shadow-sm">
                                <f.icon size={26} strokeWidth={2} />
                            </div>
                            <h3 className="text-xl font-black mb-3 tracking-tight group-hover:text-emerald-600 transition-colors">{f.title}</h3>
                            <p className="text-slate-500 text-sm leading-relaxed font-semibold">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* --- MISSION: THE "BOON" FOR PATIENTS --- */}
            {/* --- OBJECTIVE SECTION: LUMINOUS GLASS (REPLACED DARK SLATE) --- */}
            <section className="py-10 px-6">
                <div className="max-w-6xl mx-auto relative overflow-hidden rounded-[3.5rem] bg-gradient-to-br from-emerald-50 to-teal-50/50 p-10 md:p-20 border border-emerald-100 shadow-[0_40px_100px_-20px_rgba(52,211,153,0.1)]">
                    {/* Decorative Gradient Glows - Softened for Light Mode */}
                    <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-200/40 blur-[100px] -z-10" />
                    <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#34d399]/20 blur-[100px] -z-10" />

                    <div className="relative z-10 flex flex-col lg:flex-row gap-16 items-center">
                        <div className="lg:w-3/5">
                            <div className="flex items-center gap-2 text-emerald-600 font-black text-[10px] uppercase tracking-[0.3em] mb-6">
                                <Activity size={16} /> Our Objective
                            </div>
                            <h2 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tighter mb-8 leading-tight">
                                Removing psychological barriers to <span className="text-emerald-500">timely care.</span>
                            </h2>
                            <p className="text-slate-500 text-lg leading-relaxed font-medium mb-10">
                                Traditional healthcare is often slow and uncomfortable. CuraAI serves as a "boon" for modern patients, combining AI-driven guidance with military-grade data sovereignty to ensure your well-being is managed with ease.
                            </p>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="p-5 rounded-2xl bg-white border border-emerald-100 shadow-sm">
                                    <Lock className="text-emerald-500 mb-3" size={20} />
                                    <p className="text-slate-700 font-bold text-sm">Encrypted Records</p>
                                </div>
                                <div className="p-5 rounded-2xl bg-white border border-emerald-100 shadow-sm">
                                    <Globe className="text-emerald-500 mb-3" size={20} />
                                    <p className="text-slate-700 font-bold text-sm">Accessible 24/7</p>
                                </div>
                            </div>
                        </div>

                        <div className="lg:w-2/5 w-full">
                            <div className="space-y-4">
                                <div className="bg-white rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.02)] border border-emerald-50">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="size-10 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-200">
                                            <Shield size={20} />
                                        </div>
                                        <span className="font-black text-slate-800 text-sm tracking-tight">Security Standard</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full w-[98%] bg-gradient-to-r from-emerald-400 to-emerald-600" />
                                    </div>
                                </div>

                                <div className="bg-white/40 backdrop-blur-md rounded-3xl p-8 border border-white">
                                    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-2">System Status</p>
                                    <p className="text-emerald-600 text-2xl font-black">99.9% Operational</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- FINAL CALLOUT: AURORA FOOTER (PREMIUM & LIGHT) --- */}
            <section className="py-5 px-6 relative overflow-hidden">
                {/* Soft Aurora Glow Background */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-50/30 to-white -z-10" />

                
            </section>

        </div>
    );
};

export default AboutUs;