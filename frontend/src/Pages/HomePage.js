import React from "react";
import { Link } from "react-router-dom";
import {
  FaTooth,
  FaHeartbeat,
  FaBrain,
  FaVial,
  FaUserMd,
  FaFlask,
  FaXRay,
} from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import { MdPhone } from "react-icons/md";
import {
  HiLightningBolt,
  HiShieldCheck,
  HiOutlineArrowRight,
} from "react-icons/hi";
import { FaSmile } from "react-icons/fa";
import { MdMedicalServices } from "react-icons/md";
import { FaHospital, FaHeart } from "react-icons/fa";
import { MdGroups } from 'react-icons/md';
import { FaRegCheckCircle } from 'react-icons/fa';
import { MdOutlineSecurity } from 'react-icons/md';
import { LuStethoscope } from 'react-icons/lu';
import { FaStar } from 'react-icons/fa';
import { NavLink } from "react-router-dom";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar/>
      <main className="font-display pt-20 lg:pt-5">
        {/* Hero Section */}

        <section className="relative px-4 py-12 lg:py-24 overflow-hidden bg-white sm:px-6 md:px-10 lg:px-20">
          {/* Decorative Background Glows */}
          <div className="absolute -top-40 -right-40 size-[500px] bg-[#34d399]/5 rounded-full blur-[100px] -z-10 animate-pulse"></div>
          <div className="absolute bottom-0 left-0 size-[400px] bg-[#111816]/5 rounded-full blur-[100px] -z-10"></div>

          <div className="max-w-8xl mx-auto grid lg:grid-cols-12 gap-12 items-center">

            {/* Left Side: Messaging */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left z-10">

              {/* Top Badge with Lightning Icon */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#34d399]/20 bg-white shadow-sm mb-8">
                <HiLightningBolt className="text-[#34d399] animate-bounce" />
                <span className="text-[11px] font-black uppercase tracking-widest text-[#111816]">
                  Enterprise Healthcare AI
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-[#111816] leading-[1.1] tracking-tight">
                Skip the travel! <br />
                <span className="relative inline-block text-[#34d399] mt-2">
                  Take Online Doctor <br className="hidden md:block" /> Consultation
                  <svg className="absolute -bottom-2 left-0 w-full h-3 text-[#34d399]/30" viewBox="0 0 400 20" fill="none">
                    <path d="M5 15C100 5 300 5 395 15" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>

              <p className="mt-8 text-lg text-gray-500 max-w-lg font-medium leading-relaxed">
                Connect instantly with a 24/7 specialist or schedule a video visit with a particular doctor in minutes.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 mt-10">
                <NavLink to="/" className="h-14 px-8 rounded-xl bg-[#34d399] text-[#111816] font-bold hover:brightness-110 hover:-translate-y-1 transition-all shadow-lg shadow-[#34d399]/20 flex items-center gap-2 group">
                  Consult Now
                  <HiOutlineArrowRight className="group-hover:translate-x-1 transition-transform" />
                </NavLink>
                <NavLink to="/doctors" className="h-14 px-8 rounded-xl border-2 border-gray-100 text-[#111816] font-bold hover:bg-gray-50 transition-colors flex items-center gap-2">
                  <FaUserMd className="text-xl text-[#34d399]" />
                  Find Doctors
                </NavLink>
              </div>

              {/* Social Proof with Star Icons */}
              <div className="mt-12 pt-8 border-t border-gray-100 w-full flex flex-col sm:flex-row items-center gap-6">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <img key={i} src={`https://i.pravatar.cc/100?u=${i}`} className="size-10 rounded-full border-2 border-white shadow-sm" alt="user" />
                  ))}
                  <div className="size-10 rounded-full bg-[#111816] text-white flex items-center justify-center text-[10px] font-bold border-2 border-white">+2k</div>
                </div>
                <div className="text-left">
                  <div className="flex text-yellow-400 text-sm">
                    {[...Array(5)].map((_, i) => <FaStar key={i} />)}
                  </div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">
                    Trusted by 2,000+ Happy Patients
                  </p>
                </div>
              </div>
            </div>

            {/* Right Side: The Visual Collage */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-[3rem] overflow-hidden shadow-2xl bg-gray-50 group">


                {/* Shield/Status Icon */}
                <div className="absolute animate-bounce top-6 right-6 z-20 bg-white/90 backdrop-blur-md p-3 px-4 rounded-2xl shadow-xl border border-white flex items-center gap-3">
                  <div className="size-8 rounded-lg bg-[#e0f2f1] flex items-center justify-center text-[#34d399]">
                    <HiShieldCheck className="text-xl" />
                  </div>
                  <div className="leading-none">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Status</p>
                    <p className="text-xs font-black text-[#111816]">System Secured</p>
                  </div>
                </div>

                {/* Verified Specialist Card */}
                <div className="absolute bottom-8 left-6 z-20 bg-[#111816] text-white p-4 rounded-2xl shadow-2xl flex items-center gap-4 border border-white/10">
                  <div className="size-10 rounded-xl bg-[#34d399] flex items-center justify-center">
                    <MdGroups className="text-2xl text-white" />
                  </div>
                  <div>
                    <p className="text-xl font-black leading-none">500+</p>
                    <p className="text-[10px] text-[#e0f2f1] font-medium">Verified Specialists</p>
                  </div>
                </div>

                {/* Main Image with Hover Effect */}
                <img
                  src="/doctor.jpg"
                  alt="Professional Medical Consultation"
                  className="w-full aspect-[4/5] object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#111816]/50 via-transparent to-transparent opacity-60"></div>
              </div>

              {/* Watermark Stethoscope Icon */}
              <LuStethoscope className="absolute -bottom-10 -left-10 text-[#111816] text-9xl opacity-5 pointer-events-none -rotate-12" />
            </div>
          </div>
        </section>


        {/* Specialisation Section */}
        <section className="bg-[#e0f2f1] py-20 px-4 sm:px-6 md:px-10 lg:px-20">
          <div className="max-w-8xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#111816] mb-12">
              Find By Specialisation
            </h2>

            {/* Grid of Specialisations */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 mb-12">
              {[
                { icon: <FaTooth />, label: "Dentistry" },
                { icon: <FaUserMd />, label: "Primary Care" },
                { icon: <FaHeartbeat />, label: "Cardiology" },
                { icon: <FaBrain />, label: "MRI Resonance" },
                { icon: <FaVial />, label: "Blood Test" },
                { icon: <FaUserMd />, label: "Psychologist" },
                { icon: <FaFlask />, label: "Laboratory" },
                { icon: <FaXRay />, label: "X-Ray" },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center p-9 bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow"
                >
                  <div className="text-[#34d399] text-5xl mb-4">{item.icon}</div>
                  <span className="text-base font-semibold text-gray-800">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {/* View All Button */}
            <Link to="/doctors" className="bg-[#34d399] text-[#111816] px-8 py-3 rounded-lg font-semibold text-base hover:brightness-110 transition-all shadow-md">
              View All
            </Link>
          </div>
        </section>

        {/* Patient Caring Section */}

        <section className=" py-12 md:py-20 px-4 sm:px-6 md:px-10 lg:px-20">
          <div className="max-w-8xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            {/* Left Side: Scaled Down Images */}
            {/* Added 'order-2 lg:order-1' so text stays readable on top for mobile if preferred, 
            or remove to keep images on top. Increased mobile height to h-[380px] */}
            <div className="relative h-[380px] md:h-[450px] w-full flex items-center justify-center order-2 lg:order-1">
              {/* Top Background Image - Pushed further Right */}
              <div className="absolute top-0 right-0 md:right-[5%] w-[60%] md:w-[55%] z-10 transform transition hover:scale-105 duration-500">
                <img
                  src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800"
                  alt="Medical Consultation"
                  className="rounded-xl shadow-lg border-[4px] md:border-[5px] border-white object-cover w-full h-[200px] md:h-[260px]"
                />
              </div>

              {/* Bottom Foreground Image - Centered Left */}
              <div className="absolute bottom-4 left-0 md:left-5 w-[60%] md:w-[55%] z-20 transform transition hover:scale-105 duration-500">
                <img
                  src="https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&q=80&w=800"
                  alt="Patient Care"
                  className="rounded-xl shadow-2xl border-[4px] md:border-[5px] border-white object-cover w-full h-[200px] md:h-[260px]"
                />
              </div>

              {/* Floating Badge - Adjusted positioning for mobile screens */}
              <div className="absolute top-[40%] -left-2 md:-left-4 z-30 bg-white p-3 rounded-xl shadow-xl flex items-center gap-3 border border-[#e0f2f1] transform -translate-y-1/2">
                <div className="bg-[#34d399] p-2 rounded-lg shadow-sm">
                  <MdPhone className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-[#111816] font-bold text-xs">
                    Free Consultation
                  </p>
                  <p className="text-gray-400 text-[9px]">
                    Consultation with the best
                  </p>
                </div>
              </div>
            </div>

            {/* Right Side: Refined Text */}
            <div className="flex flex-col gap-6 lg:pl-12 items-center lg:items-start text-center lg:text-left order-1 lg:order-2">
              <div>
                <p className="text-xs font-bold text-[#34d399] uppercase tracking-widest">
                  Helping Patients From Around The Globe!!
                </p>
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mt-2 leading-tight">
                  <span className="text-[#111816]">Patient</span>{" "}
                  <span className="text-[#34d399]">Caring</span>
                </h2>
                {/* mx-auto ensures the max-width paragraph stays centered on small screens */}
                <p className="text-gray-500 text-sm md:text-base leading-relaxed mt-4 max-w-md mx-auto lg:mx-0">
                  Our goal is to deliver quality of care in a courteous,
                  respectful, and compassionate manner. We strive to be your first
                  and best choice.
                </p>
              </div>

              {/* Optimized Features List */}
              <ul className="space-y-4 w-full flex flex-col items-center lg:items-start">
                {[
                  "Stay Updated About Your Health",
                  "Check Your Results Online",
                  "Manage Your Appointments",
                ].map((text, idx) => (
                  <li
                    key={idx}
                    className="flex items-center text-left lg:items-start gap-3 font-bold text-[#111816] text-sm md:text-base w-fit"
                  >
                    <div className="flex-shrink-0">
                      <MdVerified className="w-5 h-5 text-[#34d399]" />
                    </div>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="bg-[#e0f2f1] py-12 md:py-20 px-4 sm:px-6 md:px-10 lg:px-20 relative overflow-hidden">
          <div className="max-w-8xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-8">
            {/* Left Side: Text Content */}
            <div className="w-full lg:w-1/2 text-center lg:text-left flex flex-col items-center lg:items-start gap-4">
              <h2 className="text-sm font-bold text-[#34d399] uppercase tracking-wider">
                Caring For The Health Of You And Your Family
              </h2>
              <h3 className="text-3xl md:text-5xl font-extrabold text-[#111816] leading-tight">
                Our Families
              </h3>
              <p className="text-gray-500 text-sm md:text-base leading-relaxed max-w-md mt-2">
                We will work with you to develop individualised care plans,
                including management of chronic diseases. If we cannot assist, we
                can provide referrals or advice about the type of practitioner you
                require.
              </p>
            </div>

            {/* Right Side: Responsive Staggered Grid */}
            <div className="w-full lg:w-1/2">
              <div className="grid grid-cols-2 gap-3 md:gap-6 max-w-[500px] mx-auto">
                {/* Column 1: Aligned Top */}
                <div className="flex flex-col gap-3 md:gap-6">
                  {/* Happy Patients */}
                  <div className="bg-white rounded-2xl shadow-md p-4 md:p-8 flex flex-col items-center text-center border border-white hover:shadow-lg transition-shadow">
                    <div className="bg-[#e0f2f1] p-3 md:p-4 rounded-full mb-3 md:mb-4">
                      <FaHeart className="w-5 h-5 md:w-6 md:h-6 text-[#34d399]" />
                    </div>
                    <h4 className="text-xl md:text-3xl font-black text-[#111816]">
                     
                    </h4>
                    <p className="text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-tighter">
                      Happy Patients
                    </p>
                  </div>

                  {/* Laboratories */}
                  <div className="bg-white rounded-2xl shadow-md p-4 md:p-8 flex flex-col items-center text-center border border-white hover:shadow-lg transition-shadow">
                    <div className="bg-[#FFF7E5] p-3 md:p-4 rounded-full mb-3 md:mb-4">
                      <FaFlask className="w-5 h-5 md:w-6 md:h-6 text-[#FFB600]" />
                    </div>
                    <h4 className="text-xl md:text-3xl font-black text-[#111816]">
                     
                    </h4>
                    <p className="text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-tighter">
                      Laboratories
                    </p>
                  </div>
                </div>

                {/* Column 2: Pushed down only on Desktop */}
                <div className="flex flex-col gap-3 md:gap-6 mt-6 md:mt-12 lg:mt-16">
                  {/* Hospitals */}
                  <div className="bg-white rounded-2xl shadow-md p-4 md:p-8 flex flex-col items-center text-center border border-white hover:shadow-lg transition-shadow">
                    <div className="bg-[#FFEBED] p-3 md:p-4 rounded-full mb-3 md:mb-4">
                      <FaHospital className="w-5 h-5 md:w-6 md:h-6 text-[#FF5B61]" />
                    </div>
                    <h4 className="text-xl md:text-3xl font-black text-[#111816]">
                      
                    </h4>
                    <p className="text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-tighter">
                      Clinics
                    </p>
                  </div>

                  {/* Expert Doctors */}
                  <div className="bg-white rounded-2xl shadow-md p-4 md:p-8 flex flex-col items-center text-center border border-white hover:shadow-lg transition-shadow">
                    <div className="bg-[#EBFAF2] p-3 md:p-4 rounded-full mb-3 md:mb-4">
                      <FaUserMd className="w-5 h-5 md:w-6 md:h-6 text-[#00BE59]" />
                    </div>
                    <h4 className="text-xl md:text-3xl font-black text-[#111816]">
                      
                    </h4>
                    <p className="text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-tighter">
                      Expert Doctors
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 sm:py-20 sm:px-6 md:px-10 lg:px-20 bg-[#f5f8f7] relative">
          <div className="max-w-8xl mx-auto  sm:px-6 lg:px-8">
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-sm sm:text-2xl md:text-sm font-bold   text-[#34d399] mb-2">
                ECOSYSTEM
              </h2>
              <p className="text-2xl sm:text-3xl  text-[#111816] font-extrabold mb-3">
                Built for every stakeholder
              </p>
              <p className="text-gray-500 text-md sm:text-base leading-relaxed">
                A unified platform that adapts to the needs of patients,
                providers, and administrators alike.
              </p>
            </div>

            {/* Cards Grid */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch max-w-7xl mx-auto px-4 py-12">

              {/* For Patients - Clean White */}
              <div className="relative group bg-white rounded-[2.5rem] p-8 shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 flex flex-col items-center lg:items-start text-center lg:text-left overflow-hidden">
                <div className="bg-[#e0f2f1] p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
                  <FaSmile className="w-7 h-7 text-[#34d399]" />
                </div>
                <h3 className="text-2xl font-black text-[#111816] mb-6">For Patients</h3>
                <ul className="space-y-4 mb-10">
                  {["Instant appointment booking", "Access to lab results 24/7", "Telehealth integration"].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-[#111816]/80 font-bold text-sm">
                      <FaRegCheckCircle className="text-[#34d399] flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto">
                  <a href="#" className="text-[#111816] font-black text-sm border-b-2 border-[#34d399] pb-1 hover:text-[#34d399] transition-all">
                    Learn about patient portal
                  </a>
                </div>
              </div>

              {/* For Providers - DARK MODE NAVY [Inspired by Photo] */}
              <div className="relative group bg-[#111816] rounded-[2.5rem] p-8 shadow-2xl md:scale-105 z-10 flex flex-col items-center lg:items-start text-center lg:text-left overflow-hidden border border-white/10">
                {/* Large Faint Icon Background */}
                <LuStethoscope className="absolute -top-4 -right-4 text-white/5 text-[12rem] -rotate-12 pointer-events-none group-hover:text-white/10 transition-colors" />

                <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl mb-6 shadow-inner">
                  <MdMedicalServices className="w-7 h-7 text-[#34d399]" />
                </div>
                <h3 className="text-2xl font-black text-white mb-6">For Doctors</h3>
                <ul className="space-y-4 mb-10 z-10">
                  {["AI-assisted documentation", "Unified patient history view", "Automated billing coding"].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-[#e0f2f1] font-bold text-sm">
                      <FaRegCheckCircle className="text-[#34d399] flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
                <button className="w-full py-4 bg-[#34d399] text-[#111816] font-black rounded-2xl hover:bg-white hover:text-[#111816] transition-all shadow-[0_10px_30px_rgba(13,242,166,0.3)] mt-auto z-10 uppercase tracking-widest text-xs">
                  Provider Login
                </button>
              </div>

              {/* For Admins - Clean White */}
              <div className="relative group bg-white rounded-[2.5rem] p-8 shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 flex flex-col items-center lg:items-start text-center lg:text-left overflow-hidden">
                <div className="bg-[#e0f2f1] p-4 rounded-full mb-6 group-hover:scale-110 transition-transform">
                  <MdOutlineSecurity className="w-7 h-7 text-[#111816]" />
                </div>
                <h3 className="text-2xl font-black text-[#111816] mb-6">For Admins</h3>
                <ul className="space-y-4 mb-10">
                  {["Real-time resource analytics", "Compliance & security dashboard", "Staff scheduling optimizer"].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-[#111816]/80 font-bold text-sm">
                      <FaRegCheckCircle className="text-[#34d399] flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto">
                  <a href="#" className="text-[#111816] font-black text-sm border-b-2 border-[#34d399] pb-1 hover:text-[#34d399] transition-all">
                    View enterprise solutions
                  </a>
                </div>
              </div>
            </div>

          </div>
        </section>


      </main>
      <Footer/>
    </>
  );
}
