import React, { useState, useEffect } from 'react';
import { useAuth } from '../Context/UserContext';   
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaUser } from 'react-icons/fa';
import { IoArrowBack } from 'react-icons/io5'; 
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

const Signup = () => {
    const { signup, loading } = useAuth();
    const [formData, setFormData] = useState({ 
        username: '', 
        email: '', 
        password: '', 
        confirmPassword: '' 
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        setFormData({
          username: "",
          email: "",
          password: "",
          confirmPassword: ""
        });
      }, []);

      
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
      
        const flexibleEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!flexibleEmailRegex.test(formData.email)) {
        return setError("Please enter a valid email format.");
    }
      
        // 2. Password match
        if (formData.password !== formData.confirmPassword) {
          return setError("Access keys do not match!");
        }
      
        // 3. Password strength (5+ chars, letter, number, special char)
        const strongPasswordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{5,}$/;
        if (!strongPasswordRegex.test(formData.password)) {
          return setError("Password must be 5+ characters, include a letter, number, and special symbol.");
        }
      
        try {
            // Pass the formData object directly
            const success = await signup(formData); 
      
            if (success) {
                // Give the user a moment to read the "Check your email" toast 
                // before redirecting
                setTimeout(() => navigate("/login"), 4000);
            }
        } catch (err) {
            setError("Signup failed. Please try again.");
        }
      };

    return (
        <div className="min-h-screen bg-white dark:bg-[#112116] flex justify-center pt-20 pb-12 p-6 font-display transition-colors duration-500 relative">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] bg-[#34d399]/10 rounded-full blur-[120px]"></div>
            </div>

            <div className="w-full max-w-[480px] z-10 relative h-fit">
                <button onClick={() => navigate(-1)} className="absolute -top-14 left-0 flex items-center gap-2 text-slate-400 hover:text-[#34d399] transition-all group py-2 px-1">
                    <div className="size-8 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center group-hover:border-[#34d399] transition-all">
                        <IoArrowBack size={18} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Go Back</span>
                </button>

                <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[3rem] border border-slate-200/50 dark:border-slate-800/50 p-8 sm:p-12">
                    <div className="text-center mb-8">
                        <h1 className="text-slate-900 dark:text-white text-3xl font-black tracking-tight mb-2">Join Cura<span className="text-[#34d399]">AI</span></h1>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-[0.2em]">Create your clinical profile</p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold text-center uppercase tracking-wider">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Username */}
                        <div className="space-y-1">
                            <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Username</label>
                            <div className="relative group">
                                <FaUser className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#34d399]" />
                                <input type="text" required className="w-full pl-14 pr-6 py-4 rounded-[1.2rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:border-[#34d399] outline-none transition-all text-sm" autoComplete='new-password' placeholder="Choose a username" onChange={(e) => setFormData({...formData, username: e.target.value})}/>
                            </div>
                        </div>

                        {/* Email */}
                        <div className="space-y-1">
                            <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Email Address</label>
                            <div className="relative group">
                                <FaEnvelope className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#34d399]" />
                                <input type="email" required className="w-full pl-14 pr-6 py-4 rounded-[1.2rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:border-[#34d399] outline-none transition-all text-sm" autoComplete='new-password' placeholder="name@gmail.com" onChange={(e) => setFormData({...formData, email: e.target.value})}/>
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-1">
                            <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Access Key</label>
                            <div className="relative group">
                                <FaLock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#34d399]" />
                                <input type={showPassword ? "text" : "password"} required className="w-full pl-14 pr-14 py-4 rounded-[1.2rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:border-[#34d399]  outline-none transition-all text-sm" autoComplete='new-password' placeholder="••••••••" onChange={(e) => setFormData({...formData, password: e.target.value})}/>
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#34d399]">
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-1">
                            <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Confirm Access Key</label>
                            <div className="relative group">
                                <FaLock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#34d399]" />
                                <input type="password" required className="w-full pl-14 pr-6 py-4 rounded-[1.2rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:border-[#34d399] outline-none transition-all text-sm" placeholder="Repeat access key" onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}/>
                            </div>
                        </div>

                        <div className="pt-4">
                            <button type="submit" disabled={loading} className="w-full bg-[#112116] dark:bg-[#34d399] text-white dark:text-[#112116] py-5 rounded-[1.5rem] font-black text-[13px] uppercase tracking-[0.3em] transition-all">
                                {loading ? "Creating..." : "Create Account"}
                            </button>
                        </div>
                    </form>

                    <p className="text-center mt-12 text-[12px] text-slate-500 font-bold uppercase tracking-widest">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-[#34d399] font-black hover:opacity-70 transition-opacity"
                        >
                           Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;