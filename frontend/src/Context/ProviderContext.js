import React, { createContext, useCallback, useState, useContext, useEffect, useMemo } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

import { useAuth } from "./UserContext";
const ProviderContext = createContext();

export const ProviderProvider = ({ children }) => {

    const { user } = useAuth();
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [clinicData, setClinicData] = useState(null);
    const [bookingStep, setBookingStep] = useState(1);
    const [reviews, setReviews] = useState([]);
    const [appointmentDetails, setAppointmentDetails] = useState({
        doctorId: null,
        slot: null,
        title: '',
        notes: '',
        paymentMethod: 'Credit Card'
    });
    const [scheduleData, setScheduleData] = useState({
        weekly: [],
        offDays: [],
        appointments: []
    });
    // Filter States
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        specialty: '',
        location: '',
        rating: '',
        insurance: '',
        price: "",
    });


    const getDoctorById = (id) => {
        return providers.find(doc => doc.id === parseInt(id));
    };

    const [currentPage, setCurrentPage] = useState(1);
    const doctorsPerPage = 6;

    // FETCH ALL DOCTOR INFO FROM DATABASE
    useEffect(() => {
        const getAllDoctorData = async () => {
            try {
                setLoading(true);
                const response = await axios.get('http://localhost:5000/doctors');
                setProviders(response.data);
            } catch (error) {
                console.error("Database Fetch Error:", error);
            } finally {
                setLoading(false);
            }
        };
        getAllDoctorData();
    }, []);


    const fetchDoctorDetails = useCallback(async (id) => {
        try {
            setLoading(true);
            const response = await axios.get(`http://localhost:5000/doctors/${id}`);
            const data = response.data;

            // Normalize backend keys to frontend expectations
            const normalizedDoctor = {
                ...data,
                experience: data.experience,
                email: data.Email,
                insurance_status: data.insurance_status,
                phone: data.phone || [], // It's already an array from backend
                universities: data.universities || [], // It's already an array from backend
                reviews: (data.reviews || []).map(r => ({
                    id: r.ReviewID,
                    patientName: `${r.patientFirstName} ${r.patientLastName}`,
                    rating: r.Rating,
                    comment: r.Comment,
                    date: r.ReviewDate,
                    patientPhoto: r.ProfilePhoto
                })),
                availability: (data.availability || []).map(a => ({
                    id: a.AvailabilityID,
                    day: a.day,
                    startTime: a.startTime,
                    endTime: a.endTime,
                    status: a.status,
                    isAvailable: a.status === 'Available'
                })),
                availableDays: [...new Set((data.availability || []).map(a => a.day))]
            };

            setSelectedDoctor(normalizedDoctor);
        } catch (error) {
            if (error.response) {
                toast.error("Could not load doctor profile");
            }
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);


    const submitReview = async (reviewData) => {
        try {
            await axios.post('http://localhost:5000/reviews', reviewData);
            toast.success("Review submitted successfully!");
            // Refresh details to show new review
            fetchDoctorDetails(reviewData.doctorId);
        } catch (error) {
            toast.error("Failed to submit review");
        }
    };
    const checkReviewEligibility = async (doctorId, userId) => {
        try {
            const response = await axios.get(`http://localhost:5000/appointments/check-eligibility`, {
                params: { doctorId, patientId: user.PatientID }
            });
            return response.data.eligible; // true or false
        } catch (error) {
            toast.error("Failed to check eligibility");
            return false;
        }
    };

    // FILTER LOGIC ENGINE
    const filteredData = useMemo(() => {
        return providers.filter((p) => {
            // 1. STRICT STATUS CHECK
            // This ensures if status is 'Disabled', they are kicked out immediately
  
            // 2. SEARCH LOGIC
            const searchFields = `
                ${p.name} 
                ${p.specialty} 
                ${p.subSpecialty} 
                ${p.address} 
                ${p.description}
            `.toLowerCase();
            const matchSearch = searchFields.includes(searchTerm.toLowerCase());
    
            // 3. REST OF YOUR FILTERS
            const matchSpecialty = filters.specialty ? p.specialty === filters.specialty : true;
            const matchLocation = filters.location ? p.address.toLowerCase().includes(filters.location.toLowerCase()) : true;
            const matchRating = filters.rating !== '' ? parseFloat(p.rating) >= parseFloat(filters.rating) : true;
    
            let matchInsurance = true;
            if (filters.insurance === 'Yes') matchInsurance = p.insurance_status === 1;
            else if (filters.insurance === 'No') matchInsurance = p.insurance_status === 0;
    
            const matchPrice = filters.price ? parseFloat(p.fee) <= parseFloat(filters.price) : true;
    
            // Return true only if they are Enabled AND match all user filters
            return matchSearch && matchSpecialty && matchLocation && matchRating && matchInsurance && matchPrice;
        });
    }, [providers, searchTerm, filters]);

    useEffect(() => { setCurrentPage(1); }, [searchTerm, filters]);

    const totalPages = Math.ceil(filteredData.length / doctorsPerPage);
    const currentDoctors = filteredData.slice((currentPage - 1) * doctorsPerPage, currentPage * doctorsPerPage);

    const updateFilter = (type, value) => {
        setFilters(prev => ({ ...prev, [type]: value }));
    };

    const clearAll = () => {
        setSearchTerm('');
        setFilters({ specialty: '', location: '', rating: "", insurance: '', price: "" });
    };

    // Helper to group availability by Morning/Afternoon
    const formatAvailability = (availList) => {
        const categories = { morning: [], afternoon: [] };
        availList.forEach(slot => {
            const hour = parseInt(slot.startTime.split(':')[0]);
            if (hour < 12) categories.morning.push(slot);
            else categories.afternoon.push(slot);
        });
        return categories;
    };

    // Function to move between steps
    const nextStep = () => setBookingStep(prev => prev + 1);
    const prevStep = () => setBookingStep(prev => prev - 1);

    
    // const fetchClinicOverview = useCallback(async (userId) => {
    //     setLoading(true);
    //     try {
    //         // 1. Get Main Dashboard Data
    //         const res = await axios.get(`http://localhost:5000/provider/clinic-overview/${userId}`);
    //         setClinicData(res.data);
    
    //         // 2. Fetch Reviews separately using the DoctorID from the first result
    //         const doctorId = res.data.allAppointments[0]?.DoctorID;
    //         if (doctorId) {
    //             const revRes = await axios.get(`http://localhost:5000/provider/reviews/${doctorId}`);
    //             setReviews(revRes.data);
    //         }
    //     } catch (err) {
    //         console.error("Dashboard failed to load:", err);
    //     } finally {
    //         setLoading(false); // This ensures the loading spinner stops!
    //     }
    // }, []);


    const fetchClinicOverview = useCallback(async (userId) => {
        setLoading(true);
        try {
            // 1. Get Main Dashboard Data
            const res = await axios.get(`http://localhost:5000/provider/clinic-overview/${userId}`);
            setClinicData(res.data);
    
            // 2. FETCH REVIEWS: Use the userId parameter directly!
            if (userId) {
                const revRes = await axios.get(`http://localhost:5000/provider/reviews/${userId}`);
                setReviews(revRes.data);
            } else {
                setReviews([]); // Safety fallback
            }
        } catch (err) {
            console.error("Dashboard failed to load:", err);
            setReviews([]); // Ensure it clears out on failure
        } finally {
            setLoading(false); 
        }
    }, []);

    const refreshProfile = useCallback(async () => {
        if (user?.DoctorID) {
            await fetchDoctorDetails(user.DoctorID);
        }
    }, [user, fetchDoctorDetails]);
 


    const updateDoctorProfile = async (doctorId, submitData) => {
        try {
            // We don't need to create a new FormData here because 
            // the Modal is already sending one (submitData)
            await axios.put(
                `http://localhost:5000/doctors/${doctorId}`,
                submitData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );

            // This re-fetches the doctor data so the UI updates instantly
            await fetchDoctorDetails(doctorId);

            return { success: true };
        } catch (err) {
            console.error("Update error:", err);
            return { success: false, message: err.response?.data?.error || "Server Error" };
        }
    };
// ProviderContext.js

// Inside ProviderContext.js
const fetchDoctorSchedule = useCallback(async (doctorId) => {
    try {
        const res = await axios.get(`http://localhost:5000/api/doctor-schedule/${doctorId}`);
        
        // IMPORTANT: Log 'res.data' here to see the EXACT names of the keys
        console.log("Data from API:", res.data);

        setScheduleData({
            weekly: res.data.weekly || [],
            offDays: res.data.offDays || res.data.unavailability || [], // Check both names
            appointments: res.data.appointments || []
        });
    } catch (err) {
        toast.error("Failed to load schedule");
    }
}, []);

const addUnavailability = async (date, reason, start = '00:00:00', end = '23:59:59') => {
    try {
        await axios.post('http://localhost:5000/api/add-unavailability', {
            DoctorID: user.DoctorID || user.id,
            Date: date,
            Reason: reason,
            StartTime: start,
            EndTime: end
        });
        toast.success("Date blocked successfully");
        fetchDoctorSchedule(user.DoctorID || user.id);
    } catch (err) {
        toast.error("Error blocking date");
    }
};

const deleteUnavailability = async (id) => {
    try {
        await axios.delete(`http://localhost:5000/api/unavailability/${id}`);
        toast.success("Off-day removed");
        fetchDoctorSchedule(user.DoctorID || user.id);
    } catch (err) {
        toast.error("Error removing off-day");
    }
};

const addWeekly = async (data) => {
    try {
        await axios.post(`http://localhost:5000/api/availability`, { 
            ...data, 
            DoctorID: user.DoctorID || user.id 
        });
        toast.success("Weekly shift added");
        fetchDoctorSchedule(user.DoctorID || user.id);
    } catch (err) {
        toast.error("Error adding shift");
    }
};

const deleteWeekly = async (id) => {
    try {
        await axios.delete(`http://localhost:5000/api/availability/${id}`);
        toast.success("Shift removed");
        fetchDoctorSchedule(user.DoctorID || user.id);
    } catch (err) {
        toast.error("Error removing shift");
    }
};

// Inside ProviderContext.js
const completeSession = async (payload) => {
    try {
        const res = await axios.post(`http://localhost:5000/provider/complete-session`, payload);
        if (res.data.success) {
            toast.success("Medical Record Finalized");
            // Refresh clinical data using your existing fetch function
            fetchClinicOverview(user.id); 
            return true;
        }
    } catch (err) {
        toast.error("Failed to update record");
        return false;
    }
};


    return (
        <ProviderContext.Provider value={{
            // ALL info is now inside each doctor object in this array
            completeSession,
            allProviders: providers,
            providers: currentDoctors,
            allCount: filteredData.length,
            searchTerm, refreshProfile,
            setSearchTerm,
            deleteUnavailability,
            filters,
            addWeekly,
            deleteWeekly,
            updateFilter,
            clearAll,
            loading,
            currentPage,
            setCurrentPage,
            totalPages,
            getDoctorById,
            selectedDoctor,
            fetchDoctorDetails,
            submitReview,
            nextStep,
            prevStep,
            formatAvailability,
            submitReview,
            checkReviewEligibility,
            fetchClinicOverview,
            clinicData,
            updateDoctorProfile,
            reviews,
            fetchDoctorSchedule,
            addUnavailability,
            scheduleData
        }}>
            {children}
        </ProviderContext.Provider>
    );
};

export const useProviders = () => useContext(ProviderContext);