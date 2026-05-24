import React, { useState, useEffect } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { IoMenu, IoClose, IoPersonOutline, IoLogOutOutline } from "react-icons/io5";
import { MdLocalHospital } from "react-icons/md";
import { useAuth } from "../Context/UserContext";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const handleLogout = () => {
    // Pass the navigate function to the context logout
    logout(navigate);
  };

  const PRIMARY = "#34d399";
  const SECONDARY = "#111816";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "lg:bg-white/70 lg:backdrop-blur-md shadow-sm" : "lg:bg-transparent"
        } bg-white border-b border-gray-100 lg:border-none`}
    >
      <div className="max-w-8xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo Section */}
        <Link to="/" className="flex items-center gap-3 group">
          <div
            style={{ backgroundColor: PRIMARY }}
            className="size-10 rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#34d399]/20 transition-transform group-hover:rotate-6"
          >
            <MdLocalHospital className="text-2xl" />
          </div>
          <h2 style={{ color: SECONDARY }} className="text-3xl font-black tracking-tighter">
            Cura<span style={{ color: PRIMARY }}>Ai</span>
          </h2>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {["Home", "Doctors", "About-Us", "Contact-Us", "FAQ"].map((item) => (
            <NavLink
              key={item}
              to={item === "Home" ? "/" : `/${item.toLowerCase()}`}
              className={({ isActive }) =>
                `text-sm font-bold transition-all duration-300 hover:text-[${PRIMARY}] ${isActive ? `text-[${SECONDARY}] border-b-2 border-[${PRIMARY}]` : "text-gray-500"
                }`
              }
              style={({ isActive }) => ({
                color: isActive ? SECONDARY : undefined,
                borderColor: isActive ? PRIMARY : "transparent",
              })}
            >
              {item}
            </NavLink>
          ))}
          
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* If logged in → show logout icon */}
          {user ? (
            <button
              onClick={handleLogout}
              style={{ color: SECONDARY }}
              className="p-2.5 rounded-full hover:bg-gray-50 transition-all"
              title="Logout"
            >
              <IoLogOutOutline size={24} />
            </button>
          ) : (
            <>
              {/* Mobile Login Icon */}
              <Link
                to="/login"
                style={{ color: SECONDARY }}
                className="lg:hidden p-2.5 rounded-full hover:bg-gray-50 transition-all"
              >
                <IoPersonOutline size={24} />
              </Link>

              {/* Desktop Auth Buttons */}
              <div className="hidden lg:flex items-center gap-3">
                <Link
                  to="/login"
                  style={{ color: SECONDARY }}
                  className="px-5 py-2.5 text-sm font-bold hover:opacity-70 transition-opacity"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  style={{ backgroundColor: PRIMARY, color: SECONDARY }}
                  className="px-6 py-2.5 rounded-xl text-sm font-black shadow-lg shadow-[#34d399]/20 hover:brightness-105 transition-all active:scale-95"
                >
                  Sign Up Free
                </Link>
              </div>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button style={{ color: SECONDARY }} className="lg:hidden p-2" onClick={toggleMenu}>
            {isMenuOpen ? <IoClose size={30} /> : <IoMenu size={30} />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div
        className={`fixed top-0 left-0 w-72 h-full bg-white shadow-2xl z-40 transform transition-transform duration-300 ${isMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex flex-col h-full p-6">
          <div className="flex items-center gap-3 mb-10">
            <div
              style={{ backgroundColor: PRIMARY }}
              className="size-9 rounded-lg flex items-center justify-center text-[#111816]"
            >
              <MdLocalHospital size={20} />
            </div>
            <h2 style={{ color: SECONDARY }} className="text-xl font-black">
              Cura Ai
            </h2>
          </div>

          <nav className="flex flex-col space-y-6">
            {["Home", "Doctors", "About-Us", "Contact-Us", "FAQ"].map((item) => (
              <NavLink
                key={item}
                to={item === "Home" ? "/" : `/${item.toLowerCase()}`}
                onClick={toggleMenu}
                style={{ color: SECONDARY }}
                className="text-lg font-bold opacity-80 hover:opacity-100 transition-opacity"
              >
                {item}
              </NavLink>
            ))}



          </nav>

          <div className="mt-auto space-y-3 pb-6">
            {user ? (
              <button
                onClick={() => {
                  handleLogout();
                  toggleMenu();
                }}
                style={{ color: SECONDARY }}
                className="flex items-center justify-center w-full py-4 rounded-xl border-2 border-gray-100 font-bold text-sm"
              >
                Logout
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  style={{ color: SECONDARY }}
                  className="flex items-center justify-center w-full py-4 rounded-xl border-2 border-gray-100 font-bold text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  style={{ backgroundColor: PRIMARY, color: SECONDARY }}
                  className="flex items-center justify-center w-full py-4 rounded-xl font-black text-sm shadow-md"
                >
                  Sign Up Free
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Backdrop */}
      {isMenuOpen && (
        <div className="fixed inset-0 bg-black/10 backdrop-blur-sm z-30" onClick={toggleMenu} />
      )}
    </header>
  );
}