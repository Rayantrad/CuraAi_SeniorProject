import React, { useState } from 'react';
import { Plus, Minus, HelpCircle, ShieldCheck,Cpu, CreditCard, Stethoscope, Clock, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {  Link } from 'react-router-dom';
const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    { 
      q: "How does the AI Triage work?", 
      a: "Our AI engine analyzes your symptoms against clinical datasets to recommend the best specialist (e.g., Cardiologist vs. Neurologist). This ensures you book with the right professional the first time.",
      icon: HelpCircle 
    },
    { 
        q: "What is 'AI Pre-Diagnosis' and how do I use it?", 
        a: "Our Smart Triage allows you to input symptoms which the AI compares against clinical patterns to provide a 'Pre-Diagnosis' report. Please note: This is a predictive tool designed to help you find the right specialist and understand the urgency of your care—it is NOT a final medical diagnosis. Only a verified Doctor can provide a definitive diagnosis and treatment plan during your consultation.",
        icon: Cpu 
      },
    { 
      q: "How do I pay for my appointment?", 
      a: "For your convenience and security, all payments are handled In-Clinic at the time of your visit. We do not process online payments, ensuring you only pay after receiving care.",
      icon: CreditCard 
    },
    { 
        q: "What is the cancellation policy?", 
        a: "Appointments can be managed via your Dashboard. For sessions booked on the current date, cancellations must be made at least 2 hours before the 'StartTime'. For appointments scheduled for future dates, please cancel at least 24 hours in advance.",
        icon: Clock 
      },
    { 
      q: "How do I access my prescription?", 
      a: "Once your doctor finalized the 'Final Diagnosis' during your session, the prescription is instantly generated as a digital record in your dashboard under 'Medical Records'.",
      icon: FileText 
    },
    { 
      q: "Are the doctors on CuraAi verified?", 
      a: "Absolutely. Every doctor must provide valid credentials and their 'Specialization' is verified by our medical board before they are listed on the platform.",
      icon: ShieldCheck 
    },
    { 
        q: "Can I see my doctor's credentials?", 
        a: "Yes. Every doctor profile displays their 'Specialization' and the 'Universities Learned In', allowing you to make an informed decision based on their academic background.",
        icon: Stethoscope 
      }
  ];

  return (
    <div className="pt-5 pb-20 px-4 min-h-screen ">
      <div className="max-w-4xl mx-auto">
        {/* Decorative Header */}
        <div className="text-center mb-20 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-100/50 blur-[100px] -z-10 rounded-full" />
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-600 mb-4 block">Knowledge Base</span>
          <h1 className="text-5xl md:text-6xl font-black text-[#111816] tracking-tighter mb-6 uppercase">
            Got <span className="text-emerald-500">Questions?</span>
          </h1>
          <p className="max-w-xl mx-auto text-slate-500 font-medium leading-relaxed">
            Everything you need to know about the CuraAi intelligent healthcare ecosystem.
          </p>
        </div>

        {/* Fluid FAQ List */}
        <div className="grid gap-4">
          {faqs.map((f, i) => {
            const Icon = f.icon;
            const isOpen = openIndex === i;
            
            return (
              <motion.div 
                key={i} 
                initial={false}
                animate={{ backgroundColor: isOpen ? "rgba(255, 255, 255, 1)" : "rgba(255, 255, 255, 0.6)" }}
                className={`rounded-[2.5rem] border transition-all duration-500 overflow-hidden ${
                  isOpen ? 'border-emerald-200 shadow-xl shadow-emerald-500/5 scale-[1.02]' : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <button 
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full p-8 flex justify-between items-center text-left transition-colors"
                >
                  <div className="flex items-center gap-6">
                    <div className={`size-12 rounded-2xl flex items-center justify-center transition-all ${
                      isOpen ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'
                    }`}>
                      <Icon size={22} />
                    </div>
                    <span className={`font-black text-sm md:text-base uppercase tracking-tight ${
                      isOpen ? 'text-[#111816]' : 'text-slate-600'
                    }`}>
                      {f.q}
                    </span>
                  </div>
                  
                  <div className={`size-8 rounded-full flex items-center justify-center transition-all ${
                    isOpen ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-50 text-slate-300'
                  }`}>
                    {isOpen ? <Minus size={16} strokeWidth={3}/> : <Plus size={16} strokeWidth={3}/>}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }} 
                      animate={{ height: "auto", opacity: 1 }} 
                      exit={{ height: 0, opacity: 0 }} 
                      transition={{ duration: 0.4, ease: [0.04, 0.62, 0.23, 0.98] }}
                    >
                      <div className="px-20 pb-10">
                        <div className="h-px w-full bg-slate-50 mb-8" />
                        <p className="text-slate-500 text-sm md:text-base font-medium leading-relaxed max-w-2xl">
                          {f.a}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 p-12 rounded-[3.5rem] bg-[#111816] text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl" />
          <h3 className="text-white font-bold text-xl mb-2">Still need help?</h3>
          <p className="text-slate-400 text-sm mb-8">Our support team is available 24/7 for technical assistance.</p>
          <Link to="/contact-us" className="bg-emerald-500 text-[#111816] px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-400 transition-all">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FAQ;