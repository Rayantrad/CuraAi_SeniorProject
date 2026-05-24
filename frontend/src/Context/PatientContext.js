import React, { createContext, useState, useContext,useCallback, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from './UserContext';

const PatientContext = createContext();

export const PatientProvider = ({ children }) => {
    const { user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [appointments, setAppointments] = useState([]);


    const refreshProfile = async () => {
      
        if (!user?.UserID) {
            setProfile(null);
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const res = await axios.get(`http://localhost:5000/patient-profile/${user.UserID}`);
            setProfile(Array.isArray(res.data) ? res.data[0] : res.data);
        } catch (err) {
            toast.error("Profile synchronization error");
        } finally {
            setLoading(false);
        }
        
      console.log("Fetching profile for user:", user?.UserID);
    };

// PatientContext.js
// PatientContext.js
// Inside PatientContext.js - update fetchPatientData
// PatientContext.js

// PatientContext.js

const fetchPatientData = useCallback(async (id) => {
  if (!id) return;
  try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/patient-profile/${id}`);
      const data = response.data;

      // DATA NORMALIZATION: Map Database columns (Right) to Frontend keys (Left)
      const normalizedPatient = {
          id: data.PatientID,
          firstName: data.FirstName,       // Matches DB column 'FirstName'
          lastName: data.LastName,         // Matches DB column 'LastName'
          gender: data.Gender,
          dob: data.DateOfBirth,
          address: data.Address,
          bloodType: data.BloodType,       // Matches DB column 'BloodType'
          insurance: data.InsuranceProvider,
          allergies: data.Allergies,
          photo: data.ProfilePhoto,
          chronic: data.ChronicDisease,    // Matches DB column 'ChronicDisease'
          language: data.PrefferesDrLanguage
      };

      setProfile(normalizedPatient);

      // Fetch history (keep this even if it's not the main problem)
      const apptRes = await axios.get(`http://localhost:5000/appointments/patient/${id}`);
      setAppointments(apptRes.data);

  } catch (error) {
      console.error("Fetch Patient Error:", error);
  } finally {
      setLoading(false);
  }
}, []);


    const updateProfile = async (formData) => {
        try {
          const formDataToSend = new FormData();
      
          // Append all non-file fields
          Object.keys(formData).forEach((key) => {
            if (key !== "ProfilePhotoFile") {
              formDataToSend.append(key, formData[key]);
            }
          });
      
          // Append file if present
          if (formData.ProfilePhotoFile) {
            formDataToSend.append("ProfilePhoto", formData.ProfilePhotoFile);
          }
      
          await axios.put(
            `http://localhost:5000/patient-profile/${profile.PatientID}`,
            formDataToSend,
            { headers: { "Content-Type": "multipart/form-data" } }
          );
      
          toast.success("Profile info Updated");
          await refreshProfile(); // refresh global state
          return { success: true };
        } catch (err) {
          console.error("Update error:", err);
          toast.error("Failed to sync with database");
          return { success: false };
        }
      };


      // Inside your PatientContext

      const fetchAppointments = async () => {
        if (!profile?.PatientID) {
            console.log("No PatientID found in profile, skipping fetch.");
            return;
        }
      
        try {
            const res = await axios.get(`http://localhost:5000/appointments/${profile.PatientID}`);
            console.log("RAW RESPONSE:", res.data); // If this is empty, the issue is the WHERE clause or PatientID type
            
            setAppointments(res.data);
        } catch (err) {
            console.error("Fetch Error:", err);
        }
    };
    const cancelAppointment = async (appointmentId) => {
      // 1. Trigger the "Premium" CuraAI Confirmation Toast
      toast(
        (t) => (
          <div className="p-1">
            <p className="mb-4 text-sm font-semibold text-gray-800">
              Are you sure you want to cancel this appointment?
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => toast.dismiss(t.id)} 
                className="px-4 py-1.5 text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors uppercase tracking-wider"
              >
                Keep it
              </button>
              <button 
                onClick={async () => {
                  toast.dismiss(t.id); // Close the ask-box
                  
                  // 2. Run the actual API call after they click "Confirm"
                  try {
                    const res = await axios.post(`http://localhost:5000/appointments/cancel`, { appointmentId });
                    if (res.data.success) {
                      toast.success(res.data.message);
                      fetchAppointments(); // Refresh the UI
                    }
                  } catch (err) {
                    toast.error(err.response?.data?.message || "Cancellation failed");
                  }
                }}
                className="px-5 py-1.5 text-xs font-bold text-white bg-[#10B981] rounded-full hover:bg-[#059669] shadow-sm transition-all uppercase tracking-wider"
              >
                Confirm
              </button>
            </div>
          </div>
        ),
        {
          position: "top-center",
          duration: Infinity, // Ensure it stays until they decide
          style: {
            minWidth: '350px',
            borderRadius: '12px',
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            padding: '16px',
          },
        }
      );
    };
    
      const onDeleteRecord = (AppointmentID) => {
        axios.delete(`http://localhost:5000/api/delete-appointment/${AppointmentID}`)
            .then(res => {
                // Update your state here to remove it from the screen immediately
                setAppointments(prev => prev.filter(a => a.AppointmentID !== AppointmentID));
            })
            .catch(err => console.log(err));
    };

    useEffect(() => { refreshProfile(); }, [user]);

    return (
        <PatientContext.Provider value={{ profile, loading,fetchPatientData, onDeleteRecord, refreshProfile,updateProfile,fetchAppointments,cancelAppointment,appointments }}>
            {children}
        </PatientContext.Provider>
    );
};

export const usePatient = () => useContext(PatientContext);