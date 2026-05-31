import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  const storedUser = localStorage.getItem("user");
  const [user, setUser] = useState(storedUser ? JSON.parse(storedUser) : null);
  const [loading, setLoading] = useState(false);

  const isAuth = !!user;

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);


  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/login", { email, password });

      if (response.data.success) {
        const user = response.data.user; // extract user object
        setUser(user);
        toast.success(`Welcome back, ${user.Username}!`); // use FullName from DB
        localStorage.setItem("user", JSON.stringify(user));
        return user;
      } else {
        toast.error(response.data.message || "Incorrect email or password ");
        return false;
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Login failed";
      toast.error(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };

 
  const signup = async (userData) => { 
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/signup", {
        username: userData.username,
        email: userData.email,
        password: userData.password
      });

      if (response.data.success) {
        toast.success(response.data.message || "Check your email to verify!");
        return true;
      } else {
        toast.error(response.data.message || "Signup failed");
        return false;
      }
    } catch (error) {
      const msg = error.response?.data?.message || "An error occurred during signup";
      toast.error(msg);
      return false;
    } finally {
      setLoading(false);
    }
  };


  const resetPassword = async (email, newPassword) => {
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/reset-password", {
        email,
        newPassword,
      });
  
      // We return the data directly so the component can see { success: true, message: "..." }
      if (response.data.success) {
        // We don't necessarily need a toast here if the UI is going to change to the "Success" view,
        // but keeping it doesn't hurt.
        return response.data; 
      } else {
        toast.error(response.data.message || "Failed to reset password");
        return response.data;
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Server error during reset";
      toast.error(msg);
      return { success: false, message: msg }; // Return an object even on error for consistency
    } finally {
      setLoading(false);
    }
  };

  const logout = (navigate) => {
    setUser(null);
    localStorage.removeItem("user");
    toast.success("Logged out successfully", {
      duration: 2500 
    });
    if (navigate) {
      navigate("/");
    }
    return true;
  };

  return (
    <AuthContext.Provider value={{ isAuth, user, login, signup, logout, loading, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);