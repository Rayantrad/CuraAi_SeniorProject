import React, { useState, useEffect } from 'react';
import { useAuth } from '../Context/UserContext';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { MdLocalHospital } from 'react-icons/md';
import { IoArrowBack } from 'react-icons/io5';
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

const Login = () => {
    const { login, loading } = useAuth();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        setFormData({ email: "", password: "" });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await login(formData.email, formData.password);
    
        if (result) {
            const userRole = result.Role?.toLowerCase();
    
            if (userRole === "admin") {
                navigate("/admin-dashboard");
            } else if (userRole === "doctor") {
                navigate("/doctor-dashboard");
            } else {
                navigate("/patient-dashboard"); // Fixed typo from "patien-dashboard"
            }
        }
    };

    return (
        
        <div className="min-h-screen bg-white dark:bg-[#112116] flex justify-center pt-24 pb-12 p-6 font-display transition-colors duration-500 relative">

            {/* CuraAI Signature Glow */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] bg-[#34d399]/10 rounded-full blur-[120px]"></div>
                <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] bg-[#34d399]/5 rounded-full blur-[120px]"></div>
            </div>

            {/* Added h-fit to ensure the wrapper doesn't stretch and break positioning */}
            <div className="w-full max-w-[460px] z-10 relative h-fit">

                {/* Fixed Navigation Back Button */}
                <button
                    onClick={() => navigate(-1)}
                    className="absolute -top-14 left-0 flex items-center gap-2 text-slate-400 hover:text-[#34d399] transition-all group py-2 px-1"
                >
                    <div className="size-8 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center group-hover:border-[#34d399] group-hover:bg-[#34d399]/5 transition-all">
                        <IoArrowBack size={18} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Go Back</span>
                </button>

                <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[3rem] shadow-[0_32px_64px_-15px_rgba(0,0,0,0.1)] border border-slate-200/50 dark:border-slate-800/50 p-8 sm:p-12 transition-all">

                    {/* Brand Identity */}
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-[#34d399]/10 rounded-[2rem] mb-6 shadow-inner transition-transform hover:scale-110 duration-500">
                            <MdLocalHospital className="text-[#34d399] text-4xl" />
                        </div>
                        <h1 className="text-slate-900 dark:text-white text-4xl font-black tracking-tight mb-3">
                            Cura<span className="text-[#34d399]">AI</span>
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 text-[13px] font-bold uppercase tracking-[0.2em] opacity-80">
                            Clinical Gateway
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-7">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">
                                Patient/Provider Email
                            </label>
                            <div className="relative group">
                                <FaEnvelope className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#34d399] transition-colors duration-300" />
                                <input
                                    type="email"
                                    required
                                    autoComplete='new-password'
                                    className="w-full pl-14 pr-6 py-5 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:ring-4 focus:ring-[#34d399]/5 focus:border-[#34d399] outline-none transition-all font-semibold placeholder:text-slate-300 dark:placeholder:text-slate-700"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">
                                    Access Key
                                </label>


                                <Link to="/reset-password">
                                    <button
                                        type="button"
                                        className="text-[10px] font-black text-[#34d399] uppercase tracking-widest hover:opacity-70 transition-opacity"
                                    >
                                        Reset
                                    </button>
                                </Link>
                            </div>
                            <div className="relative group">
                                <FaLock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#34d399] transition-colors duration-300" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="w-full pl-14 pr-14 py-5 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:ring-4 focus:ring-[#34d399]/5 focus:border-[#34d399] outline-none transition-all font-semibold placeholder:text-slate-300 dark:placeholder:text-slate-700"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    autoComplete='new-password'
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#34d399] transition-colors"
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#112116] dark:bg-[#34d399] text-white dark:text-[#112116] py-5 rounded-[1.5rem] font-black text-[13px] uppercase tracking-[0.3em] shadow-[0_20px_40px_-12px_rgba(25,230,94,0.3)] hover:shadow-[0_25px_50px_-12px_rgba(25,230,94,0.4)] hover:-translate-y-1 active:scale-[0.98] transition-all disabled:opacity-50"
                            >
                                {loading ? "Verifying..." : "Authenticate"}
                            </button>
                        </div>
                    </form>

                    <p className="text-center mt-12 text-[12px] text-slate-500 font-bold uppercase tracking-widest">
                        New to the system?{" "}
                        <Link
                            to="/signup"
                            className="text-[#34d399] font-black hover:opacity-70 transition-opacity"
                        >
                            Register Account
                        </Link>
                    </p>
                </div>

                {/* Secure Trust Badges */}
                <div className="mt-10 flex flex-wrap justify-center items-center gap-x-8 gap-y-4 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#34d399]"></div>
                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">Cura-Secure v2.4</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#34d399]"></div>
                        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">System Encrypted</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;