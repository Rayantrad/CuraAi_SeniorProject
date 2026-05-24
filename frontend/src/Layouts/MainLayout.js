import React from "react";
import Navbar from "../Components/Navbar"
import Footer from "../Components/Footer"
import { Outlet } from "react-router-dom";
import ChatbotWidget from '../Components/ChatbotWidget';

function MainLayout() {
  return (
    <div>
      <Navbar />
      <div className="min-h-[80vh] pt-5 mt-20 sm:pt-5 bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 px-5 py-12 sm:p-6 md:px-10 lg:px-20 ">
        <Outlet />
      </div>
      <Footer />
      {/* 🤖 CHATBOT GLOBAL */}
      <ChatbotWidget chatReady={true} />
    </div>
  );
}

export default MainLayout;