import React from 'react';
import { useProviders } from '../../Context/ProviderContext';
import DoctorCard from '../../Components/Cards/DoctorCard';
import { FaSearch, FaTrashAlt, FaAngleLeft, FaAngleRight, FaChevronDown, FaTimes } from 'react-icons/fa';

const ProviderSearch = () => {
    const {
        allProviders,
        providers, searchTerm, setSearchTerm,
        filters, updateFilter, clearAll,
        currentPage, setCurrentPage, totalPages
    } = useProviders();

    // DYNAMIC LOGIC: Create unique lists from database content
    const dynamicOptions = React.useMemo(() => {
        return {
            // Get unique specialties, filter out nulls, and sort alphabetically
            specialties: [...new Set(allProviders.map(doc => doc.specialty))]
                .filter(Boolean) // Removes null/undefined
                .map(s => s.trim()), // Removes accidental leading/trailing spaces

            // Get unique locations from the address field
            locations: [...new Set(allProviders.map(doc => doc.address))]
                .filter(val => val && val !== null)
                .sort()
        };
    }, [allProviders]);

    // DYNAMIC PRICE GENERATOR
    const dynamicPriceOptions = React.useMemo(() => {
        if (allProviders.length === 0) return [];

        // 1. Extract all fees as numbers
        const fees = allProviders.map(doc => parseFloat(doc.fee)).filter(f => !isNaN(f));

        const minFee = Math.min(...fees);
        const maxFee = Math.max(...fees);

        // 2. Create 5 even steps between Min and Max
        // e.g., If min is 50 and max is 250, steps will be 50, 100, 150, 200, 250
        const stepSize = (maxFee - minFee) / 4;
        const steps = [];

        for (let i = 1; i <= 5; i++) {
            const val = Math.round((minFee + (stepSize * (i - 1))) / 10) * 10; // Round to nearest 10
            steps.push(val.toString());
        }

        // Use Set to remove duplicates in case all doctors have the same fee
        return [...new Set(steps)];
    }, [allProviders]);


    // DYNAMIC RATING GENERATOR
    const dynamicRatingOptions = React.useMemo(() => {
        if (allProviders.length === 0) return [];

        const ratings = allProviders.map(doc => {
            // If rating is already an integer in DB, you can skip parseFloat
            return typeof doc.rating === "number" ? doc.rating : parseInt(doc.rating, 10);
        });

        const uniqueRatings = [...new Set(ratings)]
            .filter(r => r > 0)
            .sort((a, b) => b - a);

        return uniqueRatings; // integers only
    }, [allProviders]);

    return (
        <div className="min-h-screen  ">
            <div className="max-w-8xl mx-auto">
                {/* Header Text */}
                <div className="relative mb-12">

                    {/* subtle background glow */}

                    <div className="relative z-10">

                        {/* small label */}
                        <p className="text-sm font-medium text-emerald-600 mb-2 tracking-wide mt-10 lg:mt-0">
                            FIND YOUR DOCTOR
                        </p>

                        {/* title */}
                        <h1 className="text-4xl sm:text-5xl font-extrabold text-[#111816] leading-tight mb-3">
                            Find the Right{" "}
                            <span className="bg-gradient-to-r from-emerald-500 to-teal-400 
            bg-clip-text text-transparent">
                                Care
                            </span>{" "}
                            for You
                        </h1>

                        {/* description */}
                        <p className="text-gray-500 max-w-xl text-lg leading-relaxed">
                            Search by specialty, location, or provider name and connect with
                            trusted medical experts tailored to your needs.
                        </p>

                    </div>
                </div>
                {/* SEARCH BOX & FILTERS */}
                <div className="bg-white/70 backdrop-blur-xl p-6 rounded-3xl shadow-lg border border-gradient-to-r from-emerald-400 to-teal-500 mb-10 transition-all duration-300 hover:shadow-xl">

                    {/* Search Row */}
                    <div className="flex flex-col md:flex-row gap-4 mb-6">
                        {/* Main Input */}
                        <div className="relative flex-grow group">
                            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-emerald-500 transition-colors" />
                            <input
                                type="text"
                                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-gray-200 rounded-full focus:ring-4 focus:ring-emerald-400/50 focus:outline-none text-[#111816] shadow-inner transition-all duration-300"
                                placeholder="Search by name, specialty, or condition..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* Search Button */}
                        <button
                            className="bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-teal-500 hover:to-emerald-400 text-white px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2 transition-transform duration-300 active:scale-95 shadow-md"
                        >
                            <FaSearch className="animate-pulse" /> Search Results
                        </button>
                    </div>

                    {/* Filters Row */}
                    <div className="flex flex-wrap items-center gap-3">
                        <FilterDropdown
                            label="Specialty"
                            value={filters.specialty}
                            options={dynamicOptions.specialties}
                            onChange={(val) => updateFilter('specialty', val)}
                        />

                        <FilterDropdown
                            label="Location"
                            value={filters.location}
                            options={dynamicOptions.locations}
                            onChange={(val) => updateFilter('location', val)}
                        />

                        <FilterDropdown
                            label="Max Budget"
                            value={filters.price}
                            options={dynamicPriceOptions}
                            onChange={(val) => updateFilter('price', val)}
                            isPrice
                        />

                        <FilterDropdown
                            label="Patient Rating"
                            value={filters.rating}
                            options={dynamicRatingOptions}
                            isRating
                            onChange={(val) => updateFilter('rating', val)}
                        />

                        <FilterDropdown
                            label="Insurance"
                            value={filters.insurance}
                            options={["Yes", "No"]}
                            onChange={(val) => updateFilter('insurance', val)}
                        />

                        {/* Clear All */}
                        <button
                            onClick={clearAll}
                            className="ml-auto flex items-center gap-2 text-sm text-gray-400 hover:text-red-500 transition-colors duration-200"
                        >
                            <FaTrashAlt size={14} /> Clear All
                        </button>
                    </div>
                </div>



                {/* DOCTOR LIST - Clean vertical stack */}
                <div className="max-w-8xl mx-auto  ">
                    {providers.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 xl:gap-10 mb-12">
                            {providers.map((doc) => (
                                <DoctorCard key={doc.id} doctor={doc} />
                            ))}
                        </div>
                    ) : (
                        /* Empty State */
                        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-[3rem] border-2 border-dashed border-slate-100 dark:border-slate-800 mb-10">
                            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-full mb-4">
                                <span className="text-2xl">🔍</span>
                            </div>
                            <p className="text-slate-900 dark:text-white font-black text-lg tracking-tight">No Specialists Found</p>
                            <p className="text-slate-400 font-medium text-sm mt-1">We couldn't find any providers matching your current filters.</p>
                        </div>
                    )}
                </div>

                {/* SLIDER / PAGINATION */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center gap-2 pb-10">
                        <PaginationButton
                            icon={<FaAngleLeft />}
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(currentPage - 1)}
                        />

                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={(e) => {
                                    e.preventDefault();
                                    setCurrentPage(i + 1);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className={`w-10 h-10 rounded-lg font-bold transition-all ${currentPage === i + 1
                                    ? 'bg-[#34d399] text-[#111816] shadow-lg scale-110'
                                    : 'bg-white text-gray-500 hover:bg-[#e0f2f1]'
                                    }`}
                            >
                                {i + 1}
                            </button>
                        ))}

                        <PaginationButton
                            icon={<FaAngleRight />}
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(currentPage + 1)}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

// --- Helper Components ---

const FilterDropdown = ({ label, value, options, onChange, isRating }) => (
    <div className="relative">
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="appearance-none bg-[#F8F9FB] border border-gray-100 text-gray-600 px-4 py-2 pr-10 rounded-lg text-sm focus:outline-none focus:border-[#34d399] cursor-pointer"
        >
            <option value="">{label}</option>
            {options.map(opt => (
                <option key={opt} value={opt}>{isRating ? `${opt}+ Stars` : opt}</option>
            ))}
        </select>
        <FaChevronDown size={10} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    </div>
);

const PaginationButton = ({ icon, disabled, onClick }) => (
    <button
        type="button"
        disabled={disabled}
        onClick={(e) => {
            e.preventDefault();
            onClick();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className="p-3 bg-white text-gray-400 rounded-lg shadow-sm disabled:opacity-30 hover:text-[#34d399] transition-colors"
    >
        {icon}
    </button>
);



export default ProviderSearch;