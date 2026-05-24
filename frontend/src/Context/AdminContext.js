import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './UserContext';
import toast from 'react-hot-toast';

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allDoctors, setAllDoctors] = useState([]);
  const [allPatients, setAllPatients] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDoctorSchedule, setSelectedDoctorSchedule] = useState({ appointments: [], offDays: [] });
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [range, setRange] = useState('month'); 


  const fetchDoctorSchedule = async (doctorId) => {
    if (!doctorId) return; // Guard clause to prevent calling /undefined
    setScheduleLoading(true);
    try {
      // Add the full backend URL here
      const response = await axios.get(`http://localhost:5000/admin/doctor-schedule/${doctorId}`);
      setSelectedDoctorSchedule(response.data);
    } catch (error) {
      console.error("Schedule fetch error:", error);
      toast.error("Failed to fetch doctor schedule");
    } finally {
      setScheduleLoading(false);
    }
  };

  // 1. Define fetchManagementData FIRST so other functions can use it
  const fetchManagementData = useCallback(async () => {
    try {
      const [docRes, patRes] = await Promise.all([
        axios.get("http://localhost:5000/admin/doctors"),
        axios.get("http://localhost:5000/admin/patients")
      ]);
      setAllDoctors(docRes.data);
      setAllPatients(patRes.data);
    } catch (err) {
      console.error("Management fetch error:", err);
    }
  }, []);

  // 2. Define fetchDepartments
  const fetchDepartments = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/admin/departments");
      setDepartments(res.data);
    } catch (err) {
      console.error("Dept fetch error:", err);
    }
  }, []);

  // 3. Define registerDoctor (Now it can safely see fetchManagementData)
  const registerDoctor = useCallback(async (doctorData) => {
    try {
      const response = await axios.post("http://localhost:5000/admin/doctors", doctorData);
      await fetchManagementData(); // Refresh list immediately
      return response;
    } catch (err) {
      console.error("Registration error:", err);
      throw err;
    }
  }, [fetchManagementData]);

  // 4. Define fetchAdminData
 
 // 4. Define fetchAdminData with useCallback
const fetchAdminData = useCallback(async (selectedRange = 'week') => {
  try {
    setLoading(true);
    const [overviewRes, dashboardRes] = await Promise.all([
      axios.get("http://localhost:5000/admin/overview"),
      axios.get("http://localhost:5000/admin/dashboard", {
        params: { range: selectedRange }
      }),
    ]);

    setOverview(overviewRes.data);
   
    setDashboard(dashboardRes.data || {});



    console.log("DEBUG OVERVIEW:", overviewRes.data);
    console.log("DEBUG DASHBOARD:", dashboardRes.data);


  } catch (err) {
    console.error("Admin fetch error:", err);
  } finally {
    setLoading(false);
  }
}, []); // Empty array means this function is created once and never changes

  // Handle range changes
  const handleRangeChange = (newRange) => {
    setRange(newRange);
    fetchAdminData(newRange);
  };

  // 5. Define updateStatus
  const updateStatus = useCallback(async (role, id, field, value) => {
    try {
      const endpoint = role === 'doctor'
        ? `admin/doctors/${id}/status`
        : `admin/patients/${id}/status`;

      await axios.post(`http://localhost:5000/${endpoint}`, { [field]: value });
      await fetchManagementData(); // Refresh list immediately
    } catch (err) {
      console.error("Update status error:", err);
    }
  }, [fetchManagementData]);

  // 6. Final Effect
  useEffect(() => {
    if (user?.Role === "Admin") {
      fetchAdminData(range);
      fetchManagementData();
      fetchDepartments();
    }
  }, [user?.Role, fetchAdminData, fetchManagementData, fetchDepartments,range]);





  return (
    <AdminContext.Provider
      value={{
        overview,
       // Make sure leadSpecialist is coming FROM the overview data
leadSpecialist: overview?.leadSpecialist || 'No Activity',
        dashboard,
        loading,
        
        refresh: fetchAdminData,
        range,
        setRange: handleRangeChange,
        allDoctors,
        allPatients,
        departments,
        refresh: fetchAdminData,
        refreshManagement: fetchManagementData,
        updateStatus,
        registerDoctor,
        fetchDepartments, scheduleLoading, selectedDoctorSchedule, fetchDoctorSchedule,
          //  extracted clean data
// Inside AdminContext.js Provider value={{ ... }}
kpis: dashboard?.kpis || {},
trends: dashboard?.trends || [],
doctors: dashboard?.doctors || [],
peak: dashboard?.peak || [],
peakDays: dashboard?.peakDays || [],
weeklyComparison: dashboard?.weeklyComparison || { thisWeek: 0, lastWeek: 0 },
insights: dashboard?.insights || []
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);