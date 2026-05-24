import React from "react";
import { Link } from "react-router-dom";
import {
  Stethoscope,
  MessageSquare,
  Activity,
  UserRound,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const steps = [
  {
    icon: MessageSquare,
    title: "Describe Symptoms",
    desc: "Tell us how you're feeling in plain language.",
  },
  {
    icon: Activity,
    title: "AI Analysis",
    desc: "Our AI evaluates possible conditions.",
  },
  {
    icon: UserRound,
    title: "Get Guidance",
    desc: "Receive specialist recommendation as text.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/20">
      
      {/* HERO */}
      <section className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-xl w-full text-center">

          {/* Icon */}
          <div
            className="mx-auto mb-6 w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
            style={{
              background: "linear-gradient(135deg, #0f766e, #10b981)",
              boxShadow: "0 8px 28px rgba(16,185,129,0.35)",
            }}
          >
            <Stethoscope size={30} color="#fff" strokeWidth={1.75} />
          </div>

          {/* Badge */}
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase mb-6"
            style={{
              background: "#ecfdf5",
              border: "1px solid #6ee7b7",
              color: "#047857",
            }}
          >
            <ShieldCheck size={12} />
            AI Health Assistant
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-800 leading-tight mb-4">
            Understand your{" "}
            <span
              style={{
                background: "linear-gradient(90deg,#10b981,#0d9488)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              symptoms
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base md:text-lg text-slate-500 leading-relaxed max-w-md mx-auto mb-10">
            Describe how you're feeling and receive instant AI-powered insights — including which specialist to consult.
          </p>

          {/* Button */}
          <Link to="/chat">
            <button
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-white font-semibold text-base transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #0f766e, #10b981)",
                boxShadow: "0 6px 22px rgba(16,185,129,0.38)",
              }}
            >
              <Stethoscope size={18} />
              Start Diagnosis
              <ArrowRight size={18} />
            </button>
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-4 pb-16">
        <div className="max-w-3xl mx-auto">

          <p className="text-xs font-semibold text-emerald-600 text-center uppercase tracking-widest mb-8">
            How it works
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="relative p-5 rounded-2xl bg-white border hover:shadow-md transition-all duration-200"
                style={{ border: "1px solid #d1fae5" }}
              >
                <div className="absolute top-4 right-4 text-xs font-bold text-slate-200">
                  0{i + 1}
                </div>

                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: "#ecfdf5" }}
                >
                  <step.icon size={20} color="#10b981" />
                </div>

                <h3 className="text-sm font-semibold text-slate-700 mb-1">
                  {step.title}
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DISCLAIMER */}
      <footer className="px-4 pb-8 text-center">
        <p className="text-[11px] text-slate-400">
          For informational guidance only. Not a substitute for professional medical advice.
        </p>
      </footer>
    </div>
  );
}