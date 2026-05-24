import React, { useState } from "react";
import { IoChevronDown, IoChevronUp } from "react-icons/io5";
import { FaTwitter, FaLinkedinIn, FaInstagram } from "react-icons/fa";
import { MdLocalHospital } from "react-icons/md";

export default function Footer() {
  const [openSection, setOpenSection] = useState(null);

  const toggleSection = (sectionName) => {
    if (window.innerWidth < 1024) {
      setOpenSection(openSection === sectionName ? null : sectionName);
    }
  };

  return (
    <footer className="bg-[#111816] text-white pt-20 pb-10 border-t border-gray-800 sm:px-6 md:px-10 lg:px-20">
      <div className="max-w-8xl mx-auto px-6">
        {/* Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div>
            <div
              className="flex items-center gap-2 cursor-pointer lg:cursor-default"
              onClick={() => toggleSection("brand")}
            >
              <div className="size-8 bg-[#34d399] rounded-md flex items-center justify-center text-white">
                <MdLocalHospital className="text-lg" />
              </div>
              <h2 className="text-2xl lg:text-3xl font-bold">Cura Ai</h2>
              <span className="lg:hidden ml-auto">
                {openSection === "brand" ? <IoChevronUp /> : <IoChevronDown />}
              </span>
            </div>
            <div
              className={`overflow-hidden transition-all duration-500 ${
                openSection === "brand" ? "max-h-96" : "max-h-0 lg:max-h-full"
              }`}
            >
              <p className="text-gray-400 text-sm lg:text-base leading-relaxed mt-4 text-left">
                Pioneering the next generation of healthcare technology with
                AI-driven solutions for everyone.
              </p>
              <div className="flex gap-4 mt-6">
                <a
                  href="#"
                  className="size-10 rounded-full bg-white text-[#34d399] flex items-center justify-center hover:bg-[#34d399] hover:text-white transition-colors"
                >
                  <FaTwitter />
                </a>
                <a
                  href="#"
                  className="size-10 rounded-full bg-white text-[#34d399] flex items-center justify-center hover:bg-[#34d399] hover:text-white transition-colors"
                >
                  <FaLinkedinIn />
                </a>
                <a
                  href="#"
                  className="size-10 rounded-full bg-white text-[#34d399] flex items-center justify-center hover:bg-[#34d399] hover:text-white transition-colors"
                >
                  <FaInstagram />
                </a>
              </div>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4
              className="flex justify-between items-center text-xl lg:text-2xl font-bold mb-4 lg:mb-6 cursor-pointer lg:cursor-default"
              onClick={() => toggleSection("platform")}
            >
              Platform
              <span className="lg:hidden">
                {openSection === "platform" ? <IoChevronUp /> : <IoChevronDown />}
              </span>
            </h4>
            <div
              className={`overflow-hidden transition-all duration-500 ${
                openSection === "platform" ? "max-h-96" : "max-h-0 lg:max-h-full"
              }`}
            >
              <ul className="space-y-3 lg:space-y-4 text-sm lg:text-base text-gray-400 text-left pl-2 lg:pl-0">
                <li><a href="#" className="hover:text-[#34d399]">For Patients</a></li>
                <li><a href="#" className="hover:text-[#34d399]">For Doctors</a></li>
                <li><a href="#" className="hover:text-[#34d399]">For Payers</a></li>
                <li><a href="#" className="hover:text-[#34d399]">Integrations</a></li>
                <li><a href="#" className="hover:text-[#34d399]">Security</a></li>
              </ul>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h4
              className="flex justify-between items-center text-xl lg:text-2xl font-bold mb-4 lg:mb-6 cursor-pointer lg:cursor-default"
              onClick={() => toggleSection("company")}
            >
              Company
              <span className="lg:hidden">
                {openSection === "company" ? <IoChevronUp /> : <IoChevronDown />}
              </span>
            </h4>
            <div
              className={`overflow-hidden transition-all duration-500 ${
                openSection === "company" ? "max-h-96" : "max-h-0 lg:max-h-full"
              }`}
            >
              <ul className="space-y-3 lg:space-y-4 text-sm lg:text-base text-gray-400 text-left pl-2 lg:pl-0">
                <li><a href="#" className="hover:text-[#34d399]">About Us</a></li>
                <li><a href="#" className="hover:text-[#34d399]">Careers</a></li>
                <li><a href="#" className="hover:text-[#34d399]">Press</a></li>
                <li><a href="#" className="hover:text-[#34d399]">Contact</a></li>
              </ul>
            </div>
          </div>

          {/* Support Links */}
          <div>
            <h4
              className="flex justify-between items-center text-xl lg:text-2xl font-bold mb-4 lg:mb-6 cursor-pointer lg:cursor-default"
              onClick={() => toggleSection("support")}
            >
              Support
              <span className="lg:hidden">
                {openSection === "support" ? <IoChevronUp /> : <IoChevronDown />}
              </span>
            </h4>
            <div
              className={`overflow-hidden transition-all duration-500 ${
                openSection === "support" ? "max-h-96" : "max-h-0 lg:max-h-full"
              }`}
            >
              <ul className="space-y-3 lg:space-y-4 text-sm lg:text-base text-gray-400 text-left pl-2 lg:pl-0">
                <li><a href="#" className="hover:text-[#34d399]">Help Center</a></li>
                <li><a href="#" className="hover:text-[#34d399]">System Status</a></li>
                <li><a href="#" className="hover:text-[#34d399]">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-[#34d399]">Terms of Service</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm lg:text-base text-gray-400">
            © 2026 CuraAi Inc. All rights reserved.
          </p>
          <div className="flex gap-8 text-sm lg:text-base text-gray-400">
            <a href="#" className="hover:text-white ">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
            <a href="#" className="hover:text-white">Sitemap</a>
          </div>
        </div>
      </div>
    </footer>
  );
}