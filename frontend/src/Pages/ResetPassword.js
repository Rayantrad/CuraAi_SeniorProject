import React, { useState, useEffect } from "react";
import { useAuth } from "../Context/UserContext";
import { IoArrowBack } from "react-icons/io5";
import { MdLocalHospital } from "react-icons/md";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

const ResetPassword = () => {
  const { resetPassword, loading } = useAuth();
  const [formData, setFormData] = useState({ email: "", newPassword: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false); // Track if email was sent
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Validation Logic
    if (!formData.email.includes("@")) {
      toast.error("Please enter a valid medical registry email.");
      return;
    }

    
    const strongPasswordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{5,}$/;// Updated to 8 chars for security
    if (!strongPasswordRegex.test(formData.newPassword)) {
      toast.error("Password must be 5+ characters, include a letter, number, and special symbol.", {
        duration: 4000,
        icon: '🔐'
      });
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("Credentials mismatch: Passwords do not match.");
      return;
    }

    // 2. Logic Execution
    const loadToast = toast.loading("Initiating Secure Reset...");
    try {
      // This now calls your new POST /reset-password which sends the email
      const response = await resetPassword(formData.email, formData.newPassword);

      if (response.success) {
        toast.success("Verification Link Sent!", { id: loadToast });
        setIsEmailSent(true); // Switch UI mode
      } else {
        toast.error(response.message || "Reset failed.", { id: loadToast });
      }
    } catch (err) {
      toast.error("Security server synchronization error.", { id: loadToast });
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#112116] flex justify-center pt-24 pb-12 p-6 font-display transition-colors duration-500 relative">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] bg-[#34d399]/10 rounded-full blur-[120px]"></div>
        <div className="absolute -bottom-[10%] -left-[10%] w-[40%] h-[40%] bg-[#34d399]/5 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-[460px] z-10 relative h-fit">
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
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-[#34d399]/10 rounded-[2rem] mb-6 shadow-inner">
              <MdLocalHospital className="text-[#34d399] text-4xl" />
            </div>
            <h1 className="text-slate-900 dark:text-white text-4xl font-black tracking-tight mb-3">
              Cura<span className="text-[#34d399]">AI</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] font-black uppercase tracking-[0.3em] opacity-80">
              {isEmailSent ? "Check Your Inbox" : "Reset Gateway"}
            </p>
          </div>

          {!isEmailSent ? (
            <form onSubmit={handleSubmit} className="space-y-7" autoComplete="off">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">
                  Verified Email Address
                </label>
                <div className="relative group">
                  <FaEnvelope className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#34d399] transition-colors" />
                  <input
                    type="email"
                    required
                    className="w-full pl-14 pr-6 py-5 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:border-[#34d399] outline-none transition-all font-semibold"
                    placeholder="Enter account email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">
                  New Security Password
                </label>
                <div className="relative group">
                  <FaLock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#34d399] transition-colors" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="w-full pl-14 pr-14 py-5 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:border-[#34d399] outline-none transition-all font-semibold"
                    placeholder="••••••••"
                    value={formData.newPassword}
                    onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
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

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-6 py-5 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white focus:border-[#34d399] outline-none transition-all font-semibold"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#112116] dark:bg-[#34d399] text-white dark:text-[#112116] py-5 rounded-[1.5rem] font-black text-[13px] uppercase tracking-[0.3em] shadow-lg hover:-translate-y-1 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {loading ? "Sending Mail..." : "Send Reset Link"}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center space-y-6 py-4 animate-in fade-in zoom-in duration-500">
              <div className="size-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-2">
                <FaEnvelope size={30} />
              </div>
              <p className="text-slate-600 dark:text-slate-300 font-medium">
                We have sent a verification link to <br/>
                <span className="text-[#34d399] font-bold">{formData.email}</span>
              </p>
              <p className="text-slate-400 text-xs italic">
                Please click the link in the email to finalize your password update. The link will expire shortly.
              </p>
              <button 
                onClick={() => navigate("/login")}
                className="text-[#34d399] text-[10px] font-black uppercase tracking-[0.2em] hover:underline"
              >
                Back to Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;