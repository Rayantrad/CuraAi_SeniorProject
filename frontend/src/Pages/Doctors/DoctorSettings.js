import React, { useEffect, useState, useRef } from 'react';
import { useProviders } from '../../Context/ProviderContext';
import { useAuth } from "../../Context/UserContext";
import toast from 'react-hot-toast';
import {
  FaStethoscope, FaMapMarkerAlt, FaBriefcase, FaEnvelope,
  FaPhone, FaMoneyBillWave, FaEdit, FaCheck, FaTimes,
  FaGlobe, FaUser, FaShieldAlt, FaGraduationCap, FaPlus, FaTrash, FaInfoCircle, FaCamera, FaClock, FaUniversity
} from 'react-icons/fa';

const DoctorSetting = () => {
  const { user } = useAuth();
  const { fetchDoctorDetails, selectedDoctor, updateDoctorProfile } = useProviders();
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (user?.DoctorID) fetchDoctorDetails(user.DoctorID);
  }, [user?.DoctorID, fetchDoctorDetails]);

  if (!selectedDoctor) return <LoadingSpinner />;

  // Helper for professional avatar
  const getAvatar = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Doctor')}&background=f8fafc&color=10b981&bold=true&size=512`;

  return (
    <div className="min-h-screen md:px-3 animate-in fade-in duration-700">
      <div className="max-w-7xl mx-auto space-y-8">

        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Profile Settings</h1>
            <p className="text-slate-500 font-medium mt-1">Configure your professional presence and clinic visibility.</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="group flex items-center gap-3 bg-emerald-500 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 active:scale-95"
          >
            <FaEdit className="group-hover:rotate-12 transition-transform" />
            Modify Profile
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Panel */}
          <div className="lg:col-span-4 space-y-8">
            <section className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 z-0" />

              <div className="relative z-10 flex flex-col items-center">
                <div className="relative p-1 bg-white rounded-[3rem] shadow-2xl border border-slate-50 mb-6">
                  <img
                    src={
                      selectedDoctor.image
                        ? selectedDoctor.image.startsWith('http')
                          ? selectedDoctor.image // Use as-is if it's an internet URL
                          : `http://localhost:5000${selectedDoctor.image}` // Prefix if it's a local path
                        : getAvatar(selectedDoctor.name) // Fallback to avatar
                    }
                    className="w-40 h-40 rounded-[2.8rem] object-cover"
                    alt="Doctor"
                    onError={(e) => {
                      // If the image fails to load (broken URL), use the avatar as the final fallback
                      e.target.onerror = null;
                      e.target.src = getAvatar(selectedDoctor.name);
                    }}
                  />
                  <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-3 rounded-2xl shadow-lg border-4 border-white">
                    <FaShieldAlt size={16} />
                  </div>
                </div>

                <h2 className="text-2xl font-black text-slate-900">Dr. {selectedDoctor.name}</h2>
                <span className="mt-2 px-4 py-1.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full">
                  {selectedDoctor.specialty}
                </span>

                <div className="w-full mt-10 space-y-5">
                  <QuickInfo icon={FaEnvelope} label="Primary Contact" value={selectedDoctor.email} />
                  <QuickInfo icon={FaBriefcase} label="Clinical Experience" value={`${selectedDoctor.experience} Years`} />
                  <QuickInfo icon={FaUser} label="Gender" value={selectedDoctor.gender} />
                </div>
              </div>
            </section>

            
          </div>

          {/* Right Panel */}
          <div className="lg:col-span-8 space-y-8">
            <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100">
              <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-3">
                <div className="p-2 bg-emerald-50 text-emerald-500 rounded-xl"><FaInfoCircle size={18} /></div>
                Professional Bio
              </h3>
              <p className="text-slate-600 leading-loose font-medium">
                {selectedDoctor.description || "You haven't added a biography yet."}
              </p>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100 space-y-8">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Clinic & Billing</h4>
                  <div className="space-y-6">
                    <DetailItem icon={FaMapMarkerAlt} title="Practice Location" value={selectedDoctor.address} />
                    <DetailItem icon={FaMoneyBillWave} title="Consultation Fee" value={`$${selectedDoctor.fee}`} />
                    <DetailItem icon={FaShieldAlt} title="Insurance Policy" value={selectedDoctor.insurance_status == 1 ? "Fully Covered / Mixed" : "Private Consultation Only"} />
                  </div>
                </div>
              </section>

              <section className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-slate-100 space-y-8">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Credentials</h4>
                  <div className="space-y-6">
                    <TagList icon={FaUniversity} title="Education" items={selectedDoctor.universities} />
                    <TagList icon={FaPhone} title="Contact Lines" items={selectedDoctor.phone} />
                    <DetailItem icon={FaGlobe} title="Languages Spoken" value={selectedDoctor.language} />
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <EditDoctorModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          doctor={selectedDoctor}
          updateFunc={updateDoctorProfile} // <--- ENSURE THIS NAME MATCHES
          getAvatar={getAvatar}
        />
      )}
    </div>
  );
};

// --- SUB-COMPONENTS ---

const QuickInfo = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
    <div className="text-emerald-500 bg-white p-2.5 rounded-xl shadow-sm"><Icon size={14} /></div>
    <div>
      <p className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">{label}</p>
      <p className="text-xs font-bold text-slate-700">{value || "Not Set"}</p>
    </div>
  </div>
);

const DetailItem = ({ icon: Icon, title, value }) => (
  <div className="flex items-start gap-4">
    <div className="mt-1 text-emerald-500"><Icon size={16} /></div>
    <div>
      <p className="text-xs font-black text-slate-900 mb-1">{title}</p>
      <p className="text-sm font-medium text-slate-500 leading-snug">{value || "Information not provided"}</p>
    </div>
  </div>
);

const TagList = ({ icon: Icon, title, items }) => {
  const list = typeof items === 'string' ? items.split(',').filter(x => x.trim()) : (Array.isArray(items) ? items : []);
  return (
    <div className="flex items-start gap-4">
      <div className="mt-1 text-emerald-500"><Icon size={16} /></div>
      <div>
        <p className="text-xs font-black text-slate-900 mb-3">{title}</p>
        <div className="flex flex-wrap gap-2">
          {list.length > 0 ? list.map((item, i) => (
            <span key={i} className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-bold text-slate-600">
              {item}
            </span>
          )) : <span className="text-xs italic text-slate-400">None added</span>}
        </div>
      </div>
    </div>
  );
};

// --- UPDATED EDIT MODAL ---

const EditDoctorModal = ({ isOpen, onClose, doctor, updateFunc, getAvatar }) => {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(doctor.image ? `http://localhost:5000${doctor.image}` : getAvatar(doctor.name));
  const [photoFile, setPhotoFile] = useState(null);

  // Split name safely
  const nameParts = doctor.name ? doctor.name.split(' ') : ["", ""];

  const [formData, setFormData] = useState({
    FirstName: nameParts[0] || "",
    LastName: nameParts.slice(1).join(' ') || "",
    Specialization: doctor.specialty || "",
    YearsOfExperience: doctor.experience || "",
    ConsultationFee: doctor.fee || "",
    ClinicLocation: doctor.address || "",
    Description: doctor.description || "",
    LanguageSpoken: doctor.language || "",
    Gender: doctor.gender || "Male",
    AcceptsInsurance: doctor.insurance_status || 0,
    Email: doctor.email || ""
  });

  // Ensure list data is always an array before mapping
  const [phones, setPhones] = useState(
    doctor.phone
      ? (typeof doctor.phone === 'string' ? doctor.phone.split(',') : doctor.phone)
      : [""]
  );

  const [unis, setUnis] = useState(
    doctor.universities
      ? (typeof doctor.universities === 'string' ? doctor.universities.split(',') : doctor.universities)
      : [""]
  );

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    const loadingToast = toast.loading("Syncing professional profile...");

    try {
      const submitData = new FormData();
      const cleanedPhones = phones.map(p => p.trim()).filter(p => p !== "");
      const cleanedUnis = unis.map(u => u.trim()).filter(u => u !== "");

      // 1. Append the simple fields
      Object.keys(formData).forEach(key => {
        submitData.append(key, formData[key]);
      });

      // 2. Append the special lists
      submitData.append('PhoneNumber', cleanedPhones.join(','));
      submitData.append('Universities', cleanedUnis.join(','));

      // 3. Append File - MUST match upload.single("DoctorPhoto") in backend
      if (photoFile) {
        submitData.append('DoctorPhoto', photoFile);
      } else {
        // Send the existing image path if no new file is selected
        submitData.append('image', doctor.image);
      }

      // 4. Call the context function
      const doctorId = doctor.DoctorID || doctor.id;
      const res = await updateFunc(doctorId, submitData);

      if (res.success) {
        toast.success("Profile updated!", { id: loadingToast });
        onClose();
      } else {
        toast.error(res.message, { id: loadingToast });
      }
    } catch (error) {
      toast.error("Connection failed", { id: loadingToast });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-5xl max-h-[92vh] overflow-hidden rounded-[3.5rem] shadow-2xl flex flex-col animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-8 border-b flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Edit Professional Info</h2>
            <p className="text-sm text-slate-500 font-medium">Refine your public clinical presence.</p>
          </div>
          <button onClick={onClose} className="p-4 hover:bg-rose-50 hover:text-rose-500 rounded-2xl transition-all group active:scale-90">
            <FaTimes size={20} className="group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="overflow-y-auto p-10 space-y-12 flex-1 custom-scrollbar">
          {/* Photo Logic */}
          <div className="flex flex-col items-center">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current.click()}>
              <img src={previewUrl} className="w-32 h-32 rounded-[2.5rem] object-cover ring-8 ring-slate-50 shadow-xl" alt="Preview"
                onError={(e) => { e.target.src = getAvatar(formData.FirstName); }} />
              <div className="absolute inset-0 bg-emerald-500/80 rounded-[2.5rem] opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-all scale-95 group-hover:scale-100">
                <FaCamera size={24} />
                <span className="text-[8px] font-black uppercase mt-2">Change Photo</span>
              </div>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
          </div>

          {/* Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormInput label="First Name" value={formData.FirstName} onChange={(v) => setFormData({ ...formData, FirstName: v })} />
            <FormInput label="Last Name" value={formData.LastName} onChange={(v) => setFormData({ ...formData, LastName: v })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FormInput label="Expertise" value={formData.Specialization} onChange={(v) => setFormData({ ...formData, Specialization: v })} />
            <FormInput label="Years Exp." type="number" value={formData.YearsOfExperience} onChange={(v) => setFormData({ ...formData, YearsOfExperience: v })} />
            <FormInput label="Fee ($)" type="number" value={formData.ConsultationFee} onChange={(v) => setFormData({ ...formData, ConsultationFee: v })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormInput label="Clinic Location" value={formData.ClinicLocation} onChange={(v) => setFormData({ ...formData, ClinicLocation: v })} />
            <FormInput label="Languages" value={formData.LanguageSpoken} onChange={(v) => setFormData({ ...formData, LanguageSpoken: v })} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FormInput label="Email Address" value={formData.Email} onChange={(v) => setFormData({ ...formData, Email: v })} />
            <div className="flex flex-col gap-3">
              <label className="text-xs font-black uppercase text-slate-400 tracking-[0.1em] ml-2">Gender</label>
              <select value={formData.Gender} onChange={(e) => setFormData({ ...formData, Gender: e.target.value })} className="bg-slate-50 p-5 rounded-[1.5rem] outline-none border border-transparent focus:border-emerald-500 font-bold text-sm">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div className="flex flex-col gap-3">
              <label className="text-xs font-black uppercase text-slate-400 tracking-[0.1em] ml-2">Insurance Policy</label>
              <select value={formData.AcceptsInsurance} onChange={(e) => setFormData({ ...formData, AcceptsInsurance: parseInt(e.target.value) })} className="bg-slate-50 p-5 rounded-[1.5rem] outline-none border border-transparent focus:border-emerald-500 font-bold text-sm">
                <option value={1}>Accepts Insurance</option>
                <option value={0}>Private Only</option>
              </select>
            </div>
          </div>

          <div className="space-y-8 border-t pt-10">
            <DynamicList label="Affiliated Universities" list={unis} setList={setUnis} icon={FaUniversity} />
            <DynamicList label="Public Phone Lines" list={phones} setList={setPhones} icon={FaPhone} />
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-xs font-black uppercase text-slate-400 tracking-[0.1em] ml-2">About Your Practice</label>
            <textarea rows={4} value={formData.Description} onChange={(e) => setFormData({ ...formData, Description: e.target.value })}
              className="bg-slate-50 p-6 rounded-[2rem] outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-sm transition-shadow"
              placeholder="Describe your medical philosophy..." />
          </div>
        </form>

        {/* Footer */}
        <div className="p-8 border-t bg-slate-50/50">
          <button type="button" onClick={handleSave} className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-xl hover:bg-emerald-500 transition-all active:scale-[0.98]">
            Save & Sync Profile
          </button>
        </div>
      </div>
    </div>
  );
};

const FormInput = ({ label, value, onChange, type = "text" }) => (
  <div className="flex flex-col gap-3">
    <label className="text-xs font-black uppercase text-slate-400 tracking-[0.1em] ml-2">{label}</label>
    <input type={type} value={value || ""} onChange={(e) => onChange(e.target.value)}
      className="bg-slate-50 p-5 rounded-[1.5rem] outline-none border border-transparent focus:border-emerald-500 focus:bg-white transition-all font-bold text-sm" />
  </div>
);

const DynamicList = ({ label, list, setList, icon: Icon }) => (
  <div className="space-y-4">
    <label className="text-xs font-black uppercase text-slate-400 tracking-[0.1em] ml-2">{label}</label>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {list.map((val, i) => (
        <div key={i} className="flex gap-3 group">
          <div className="flex-1 relative">
            <Icon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
            <input className="w-full bg-slate-50 p-4 pl-12 rounded-2xl outline-none border border-transparent focus:border-emerald-500 focus:bg-white font-bold text-xs transition-all"
              value={val} onChange={(e) => {
                const copy = [...list];
                copy[i] = e.target.value;
                setList(copy);
              }} />
          </div>
          <button type="button" onClick={() => setList(list.filter((_, idx) => idx !== i))} className="text-slate-300 hover:text-rose-500 transition-colors px-2"><FaTrash size={14} /></button>
        </div>
      ))}
    </div>
    <button type="button" onClick={() => setList([...list, ""])} className="text-[10px] font-black text-emerald-500 uppercase flex items-center gap-2 hover:bg-emerald-50 px-4 py-2 rounded-xl w-fit transition-all mt-2">
      <FaPlus /> Add Another Entry
    </button>
  </div>
);

const LoadingSpinner = () => (
  <div className="min-h-screen flex flex-col items-center justify-center gap-4">
    <div className="w-12 h-12 border-[5px] border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
    <p className="text-xs font-black uppercase text-slate-400 tracking-widest animate-pulse">Initializing Dashboard...</p>
  </div>
);

export default DoctorSetting;