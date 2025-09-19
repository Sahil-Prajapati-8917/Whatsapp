// File: src/pages/allcampaign.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { CiEdit, CiSearch, CiImport } from "react-icons/ci";
import { IoTrashOutline, IoClose } from "react-icons/io5";
import { FaDownload } from "react-icons/fa"; // Import FaDownload icon
import toast from "react-hot-toast";
import axios from "axios";
import { CiBadgeDollar } from "react-icons/ci";
// Status options with colors
const statusOptions = [
    { name: "Compeleted", color: "bg-green-100 text-green-700" },
    { name: "Pending", color: "bg-orange-100 text-orange-700" },
    { name: "pending", color: "bg-orange-100 text-orange-700" },
    { name: "Cancelled", color: "bg-red-300 text-red-900" },
    { name: "Running", color: "bg-gray-400 text-white" },
];

const AllCampaign = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [campaigns, setCampaigns] = useState([]);
    const [filteredCampaigns, setFilteredCampaigns] = useState([]);
    const [showDeletePopup, setShowDeletePopup] = useState(false);
    const [selectedCampaign, setSelectedCampaign] = useState(null);
    const [showEditPopup, setShowEditPopup] = useState(false);
    const [showDeductCreditPopup, setShowDeductCreditPopup] = useState(false); // New state for deduct credit popup
    const [deductAmount, setDeductAmount] = useState(""); // State for deduction amount input
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activecampaign_type, setActivecampaign_type] = useState("all"); // "all", "with_button", "without_button"

    // new state for message popup
    const [showMessagePopup, setShowMessagePopup] = useState(false);
    const [selectedMessageCampaign, setSelectedMessageCampaign] = useState(null);
    const [showMobileNumberPopup, setShowMobileNumberPopup] = useState(false); // New state for mobile number popup
    const [selectedMobileNumberCampaign, setSelectedMobileNumberCampaign] = useState(null); // New state for selected campaign for mobile numbers
    const [showButtonDetailsPopup, setShowButtonDetailsPopup] = useState(false); // New state for button details popup
    const [selectedButtonCampaign, setSelectedButtonCampaign] = useState(null); // New state for selected campaign for button details
    const [showDownloadOptionsPopup, setShowDownloadOptionsPopup] = useState(false); // New state for download options popup
    const [selectedDownloadCampaign, setSelectedDownloadCampaign] = useState(null); // New state for selected campaign for download

    const deletePopupRef = useRef(null);
    const editPopupRef = useRef(null);
    const messagePopupRef = useRef(null);
    const deductCreditPopupRef = useRef(null); // New ref for deduct credit popup
    const mobileNumberPopupRef = useRef(null); // New ref for mobile number popup
    const buttonDetailsPopupRef = useRef(null); // New ref for button details popup
    const downloadOptionsPopupRef = useRef(null); // New ref for download options popup

    // Helper function to truncate message
    const truncateMessage = (message, maxLength) => {
        if (!message) return "";
        const strippedMessage = message.replace(/<[^>]*>?/gm, ''); // Remove HTML tags
        if (strippedMessage.length > maxLength) {
            return strippedMessage.substring(0, maxLength) + "...";
        }
        return strippedMessage;
    };

    const fetchCampaigns = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('No authentication token found.');
            }
            const promise = axios.get(`${import.meta.env.VITE_API_URL}/api/auth/a_campaigns`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            toast.promise(promise, {
                loading: 'Fetching campaigns...',
                success: 'Campaigns loaded!',
                error: 'Failed to load campaigns.',
            });

            const response = await promise;
            const campaignsWithButtonInfo = response.data.campaigns.map(campaign => {
                // Use campaign.campaign_type directly if available, otherwise derive it
                const determinedCampaignType = campaign.campaign_type 
                    ? campaign.campaign_type 
                    : (campaign.deductedCredits > 0 ? "with_button" : "without_button");

                return {
                    ...campaign,
                    campaign_type: determinedCampaignType,
                    ...(determinedCampaignType === "with_button" && {
                        buttonTitle: campaign.button_title || "N/A", // Use button_title from provided data
                        buttonUrl: campaign.button_url || "N/A",     // Use button_url from provided data
                        buttonNumber: campaign.button_number || "N/A", // Use button_number from provided data
                    }),
                    fileUrls: campaign.fileUrls ? campaign.fileUrls.map(url => `${import.meta.env.VITE_API_URL}${url.startsWith('/') ? url : '/' + url}`) : []
                };
            });
            setCampaigns(campaignsWithButtonInfo);
        } catch (err) {
            setError(err.message || 'Failed to fetch campaigns.');
        } finally {
            setLoading(false);
        }
    }, []); // Empty dependency array for useCallback

    // Fetch campaigns from API
    useEffect(() => {
        fetchCampaigns();
    }, [fetchCampaigns]); // Depend on fetchCampaigns

    // Filter campaigns by search and campaign_type
    useEffect(() => {
        let tempFiltered = campaigns.filter((c) =>
            Object.values(c).some((val) =>
                String(val).toLowerCase().includes(searchTerm.toLowerCase())
            )
        );

        if (activecampaign_type === "with_button") {
            tempFiltered = tempFiltered.filter(c => c.campaign_type === "with_button");
        } else if (activecampaign_type === "without_button") {
            tempFiltered = tempFiltered.filter(c => c.campaign_type === "without_button");
        }
        setFilteredCampaigns(tempFiltered);
    }, [searchTerm, campaigns, activecampaign_type]);

    const clearSearch = () => setSearchTerm("");

    const handleOpenDeletePopup = (campaign) => {
        setSelectedCampaign(campaign);
        setShowDeletePopup(true);
    };

    const handleCloseDeletePopup = () => {
        setShowDeletePopup(false);
        setSelectedCampaign(null);
    };

    const handleDeleteCampaign = async () => {
        if (selectedCampaign) {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    throw new Error('No authentication token found.');
                }
                await axios.delete(`${import.meta.env.VITE_API_URL}/api/auth/campaigns/${selectedCampaign._id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                const updatedCampaigns = campaigns.filter((c) => c._id !== selectedCampaign._id);
                setCampaigns(updatedCampaigns);
                toast.success(`Campaign "${selectedCampaign.campaignname}" deleted`);
                handleCloseDeletePopup();
            } catch (err) {
                toast.error(err.response?.data?.error || 'Failed to delete campaign.');
            }
        }
    };

    const handleOpenEditPopup = (campaign) => {
        setSelectedCampaign(campaign);
        setShowEditPopup(true);
    };

    const handleCloseEditPopup = () => {
        setShowEditPopup(false);
        setSelectedCampaign(null);
    };

    const handleStatusChange = async (status) => {
        if (selectedCampaign) {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    throw new Error('No authentication token found.');
                }
                await axios.put(`${import.meta.env.VITE_API_URL}/api/auth/campaigns/${selectedCampaign._id}`, { status }, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                const updated = campaigns.map((c) =>
                    c._id === selectedCampaign._id ? { ...c, status } : c
                );
                setCampaigns(updated);
                toast.success(`Status updated to "${status}"`);
                handleCloseEditPopup();
            } catch (err) {
                toast.error(err.response?.data?.error || 'Failed to update campaign status.');
            }
        }
    };

    // open message popup
    const handleOpenMessagePopup = (campaign) => {
        setSelectedMessageCampaign(campaign);
        setShowMessagePopup(true);
    };

    const handleCloseMessagePopup = () => {
        setShowMessagePopup(false);
        setSelectedMessageCampaign(null);
    };

    // Open/Close Mobile Number Popup
    const handleOpenMobileNumberPopup = (campaign) => {
        setSelectedMobileNumberCampaign(campaign);
        setShowMobileNumberPopup(true);
    };

    const handleCloseMobileNumberPopup = () => {
        setShowMobileNumberPopup(false);
        setSelectedMobileNumberCampaign(null);
    };

    // Open/Close Deduct Credit Popup
    const handleOpenDeductCreditPopup = (campaign) => {
        setSelectedCampaign(campaign);
        setShowDeductCreditPopup(true);
        setDeductAmount(""); // Reset amount when opening
    };

    const handleCloseDeductCreditPopup = () => {
        setShowDeductCreditPopup(false);
        setSelectedCampaign(null);
        setDeductAmount("");
    };

    const handleCopyMessage = () => {
        if (selectedMessageCampaign?.message) {
            navigator.clipboard.writeText(selectedMessageCampaign.message)
                .then(() => toast.success("Message copied to clipboard!"))
                .catch(() => toast.error("Failed to copy message."));
        }
    };

    const handleCopyMobileNumbers = () => {
        if (selectedMobileNumberCampaign?.mobienumbers) {
            navigator.clipboard.writeText(selectedMobileNumberCampaign.mobienumbers)
                .then(() => toast.success("Mobile numbers copied to clipboard!"))
                .catch(() => toast.error("Failed to copy mobile numbers."));
        }
    };

    // Open/Close Button Details Popup
    const handleOpenButtonDetailsPopup = (campaign) => {
        setSelectedButtonCampaign(campaign);
        setShowButtonDetailsPopup(true);
    };

    const handleCloseButtonDetailsPopup = () => {
        setShowButtonDetailsPopup(false);
        setSelectedButtonCampaign(null);
    };

    const handleDeductCredits = async () => {
        if (selectedCampaign && deductAmount) {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    throw new Error('No authentication token found.');
                }
                const amountToDeduct = parseInt(deductAmount, 10);
                if (isNaN(amountToDeduct) || amountToDeduct <= 0) {
                    toast.error("Please enter a valid positive amount to deduct.");
                    return;
                }

                const response = await axios.put(
                    `${import.meta.env.VITE_API_URL}/api/auth/deduct-credits-from-campaign-user/${selectedCampaign._id}`,
                    { amount: amountToDeduct },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                toast.success(response.data.message);
                handleCloseDeductCreditPopup();
                fetchCampaigns(); 
            } catch (err) {
                toast.error(err.response?.data?.error || 'Failed to deduct credits.');
            }
        }
    };

    // Close popup when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showDeletePopup && deletePopupRef.current && !deletePopupRef.current.contains(event.target)) {
                handleCloseDeletePopup();
            }
            if (showEditPopup && editPopupRef.current && !editPopupRef.current.contains(event.target)) {
                handleCloseEditPopup();
            }
            if (showMessagePopup && messagePopupRef.current && !messagePopupRef.current.contains(event.target)) {
                handleCloseMessagePopup();
            }
            if (showDeductCreditPopup && deductCreditPopupRef.current && !deductCreditPopupRef.current.contains(event.target)) {
                handleCloseDeductCreditPopup();
            }
            if (showMobileNumberPopup && mobileNumberPopupRef.current && !mobileNumberPopupRef.current.contains(event.target)) {
                handleCloseMobileNumberPopup();
            }
            if (showButtonDetailsPopup && buttonDetailsPopupRef.current && !buttonDetailsPopupRef.current.contains(event.target)) {
                handleCloseButtonDetailsPopup();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showDeletePopup, showEditPopup, showMessagePopup, showDeductCreditPopup, showMobileNumberPopup, showButtonDetailsPopup, showDownloadOptionsPopup]);

    // Open/Close Download Options Popup
    const handleOpenDownloadOptionsPopup = (campaign) => {
        setSelectedDownloadCampaign(campaign);
        setShowDownloadOptionsPopup(true);
    };

    const handleCloseDownloadOptionsPopup = () => {
        setShowDownloadOptionsPopup(false);
        setSelectedDownloadCampaign(null);
    };

    const handleDownloadFile = async (url, filename) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('No authentication token found.');
            }

            const response = await axios.get(url, {
                responseType: 'blob', 
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const blob = new Blob([response.data]);
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(link.href); 
            toast.success(`Downloading ${filename}...`);
        } catch (error) {
            console.error("Download failed:", error);
            toast.error(`Failed to download ${filename}.`);
        }
    };

    const handleDownloadImage = () => {
        if (selectedDownloadCampaign?.fileUrls && selectedDownloadCampaign?.fileNames) {
            const imageFiles = selectedDownloadCampaign.fileUrls.filter((_, index) => {
                const fileName = selectedDownloadCampaign.fileNames[index];
                return /\.(jpg|jpeg|png|gif)$/i.test(fileName);
            });

            if (imageFiles.length > 0) {
                imageFiles.forEach((url, _) => { // Use url, but ignore index
                    const fileName = selectedDownloadCampaign.fileNames[selectedDownloadCampaign.fileUrls.indexOf(url)];
                    handleDownloadFile(url, fileName);
                });
                handleCloseDownloadOptionsPopup();
            } else {
                toast.error("No image files found for this campaign.");
            }
        } else {
            toast.error("No files available for download.");
        }
    };

    const handleDownloadCSV = () => {
        if (selectedDownloadCampaign?.fileUrls && selectedDownloadCampaign?.fileNames) {
            const csvFiles = selectedDownloadCampaign.fileUrls.filter((_, index) => {
                const fileName = selectedDownloadCampaign.fileNames[index];
                return /\.csv$/i.test(fileName);
            });

            if (csvFiles.length > 0) {
                csvFiles.forEach((url, _) => { // Use url, but ignore index
                    const fileName = selectedDownloadCampaign.fileNames[selectedDownloadCampaign.fileUrls.indexOf(url)];
                    handleDownloadFile(url, fileName);
                });
                handleCloseDownloadOptionsPopup();
            } else {
                toast.error("No CSV files found for this campaign.");
            }
        } else {
            toast.error("No files available for download.");
        }
    };


    return (
        <div className="flex  h-screen">
            <div className="flex-1 flex flex-col">
                <div className="flex-1 flex flex-col p-4 ">
                    <div className="flex items-center justify-between mb-3">
                        <h1 className="text-xl font-bold text-black">All Campaigns</h1>
                        <div className="flex space-x-2 p-1 bg-gray-200 rounded-full">
                            <button
                                onClick={() => setActivecampaign_type("all")}
                                className={`px-4 py-2 rounded-full text-sm font-medium ${activecampaign_type === "all" ? "bg-blue-500 text-white" : "text-gray-700 hover:bg-gray-300"}`}
                            >
                                All Campaigns
                            </button>
                            <button
                                onClick={() => setActivecampaign_type("with_button")}
                                className={`px-4 py-2 rounded-full text-sm font-medium ${activecampaign_type === "with_button" ? "bg-blue-500 text-white" : "text-gray-700 hover:bg-gray-300"}`}
                            >
                                With Button
                            </button>
                            <button
                                onClick={() => setActivecampaign_type("without_button")}
                                className={`px-4 py-2 rounded-full text-sm font-medium ${activecampaign_type === "without_button" ? "bg-blue-500 text-white" : "text-gray-700 hover:bg-gray-300"}`}
                            >
                                Without Button
                            </button>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-60 mb-3 ml-auto">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                            <CiSearch size={20} />
                        </span>
                        <input
                            type="text"
                            placeholder="Search by any field..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-8 py-2 border border-gray-400 rounded-full text-gray-700 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 "
                        />
                        {searchTerm && (
                            <button
                                onClick={clearSearch}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-gray-700 font-bold bg-white rounded-full w-5 h-5 flex items-center justify-center"
                            >
                                ×
                            </button>
                        )}
                    </div>

                    {/* Table */}
                    <div className=" overflow-auto pb-18  bg-white rounded-lg ">
                        
                            <table className="w-full pb-60  border-collapse text-sm border border-gray-300 overflow-auto">
                                <thead>
                                    <tr className="bg-blue-500 text-white text-left text-sm  ">
                                        <th className="px-2 py-1 border border-gray-300">Sr.No</th>
                                        <th className="px-2 py-1 border border-gray-300">Name</th>
                                        <th className="px-2 py-1 border border-gray-300">Number</th>
                                        <th className="px-2 py-1 border border-gray-300">Date</th>
                                        <th className="px-2 py-1 border border-gray-300">Credit</th>
                                        <th className="px-2 py-1 border border-gray-300">Message</th>
                                        <th className="px-2 py-1 border border-gray-300 text-center">Status</th>
                                        <th className="px-2 py-1 border border-gray-300 text-center">campaign_type</th>
                                        {activecampaign_type !== "without_button" && activecampaign_type !== "all"  && (
                                            <>
                                                <th className="px-2 py-1 border border-gray-300 text-center">Button Title</th>
                                                <th className="px-2 py-1 border border-gray-300 text-center">Button URL</th>
                                                <th className="px-2 py-1 border border-gray-300 text-center">Button Number</th>
                                            </>
                                        )}
                                        <th className="px-2 py-1 border border-gray-300 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan={activecampaign_type === "without_button" ? "9" : "12"} className="text-center py-4 text-gray-500">
                                                Loading campaigns...
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan={activecampaign_type === "without_button" ? "9" : "12"} className="text-center py-4 text-red-500">
                                                Error: {error}
                                            </td>
                                        </tr>
                                    ) : filteredCampaigns.length > 0 ? (
                                        filteredCampaigns.map((c, index) => {
                                            const option = statusOptions.find((o) => o.name === c.status);
                                            const statusClass = option ? option.color : "bg-gray-100 text-gray-600";
                                            return (
                                                <tr key={c._id} className="hover:bg-gray-100 text-black">
                                                    <td className="px-2 py-1 border border-gray-300">{index + 1}</td>
                                                    <td className="px-2 py-1 border border-gray-300">{c.campaignname}</td>
                                                    <td
                                                        className="px-2 py-1 border border-gray-300 cursor-pointer text-blue-600 hover:underline max-w-xs overflow-hidden text-ellipsis whitespace-nowrap"
                                                        onClick={() => handleOpenMobileNumberPopup(c)}
                                                        title="Click to view full mobile numbers"
                                                    >
                                                        <span className="truncate w-[1vw] ">{truncateMessage(c.mobienumbers,15)}</span>
                                                    </td>
                                                    <td className="px-2 py-1 border border-gray-300">{new Date(c.startdate).toLocaleDateString()}</td>
                                                    <td className="px-2 py-1 border border-gray-300">{c.deductedCredits || 0}</td> {/* Display deducted credits */}
                                                    <td
                                                        className="px-2 py-1 border border-gray-300 cursor-pointer text-blue-600 hover:underline max-w-xs overflow-hidden text-ellipsis whitespace-nowrap"
                                                        onClick={() => handleOpenMessagePopup(c)}
                                                        title="Click to view full message"
                                                    >
                                                        {truncateMessage(c.message, 20)}
                                                    </td>
                                                    <td className="px-2 py-1 border border-gray-300 text-center">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusClass}`}>
                                                            {c.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-2 py-1 border border-gray-300 text-center">
                                                        <span className={`px-2 py-[2px] text-xs rounded-full `}>
                                                            {c.campaign_type}
                                                        </span>
                                                    </td>
                                                    {activecampaign_type !== "without_button" && activecampaign_type !== "all"  && (
                                                        <>
                                                            <td className="px-2 py-1 border border-gray-300">
                                                                {c.campaign_type === "with_button" ? c.buttonTitle : "N/A"}
                                                            </td>
                                                            <td className="px-2 py-1 border border-gray-300">
                                                                {c.campaign_type === "with_button" ? c.buttonUrl : "N/A"}
                                                            </td>
                                                            <td className="px-2 py-1 border border-gray-300">
                                                                {c.campaign_type === "with_button" ? c.buttonNumber : "N/A"}
                                                            </td >
                                                        </>
                                                    )}
                                                    <td className="px-2 py-1 border border-gray-300">
                                                        <div className="flex gap-1 justify-center text-base">
                                                            <button
                                                                onClick={() => handleOpenEditPopup(c)}
                                                                className="text-green-600 hover:text-green-800 border border-green-600 hover:border-green-800 px-1 py-0.5 rounded-full"
                                                            >
                                                                <CiEdit />
                                                            </button>
                                                            {c.campaign_type === "with_button" && activecampaign_type !== "all"  && (
                                                                <button
                                                                    onClick={() => handleOpenButtonDetailsPopup(c)}
                                                                    className="text-purple-600 hover:text-purple-800 border border-purple-600 hover:border-purple-800 px-1 py-0.5 rounded-full"
                                                                    title="View Button Details"
                                                                >
                                                                    <CiImport /> {/* Reusing CiImport for now, consider a new icon */}
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={() => handleOpenDeductCreditPopup(c)} // New button for deducting credits
                                                                className="text-blue-500 hover:text-blue-700 bg-white border border-blue-500 hover:border-blue-700 px-1 py-0.5 rounded-full"
                                                                title="Deduct Credits"
                                                            >
                                                                <CiBadgeDollar />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDownloadOptionsPopup(c)}
                                                                className="text-gray-600 hover:text-gray-800 border border-gray-600 hover:border-gray-800 px-1 py-0.5 rounded-full"
                                                                title="Download Files"
                                                            >
                                                                <FaDownload />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeletePopup(c)}
                                                                className="text-red-600 hover:text-red-800 border border-red-600 hover:border-red-800 px-1 py-0.5 rounded-full"
                                                            >
                                                                <IoTrashOutline />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={activecampaign_type === "without_button" ? "9" : "12"} className="text-center py-3 text-gray-500 border border-gray-300">
                                                No campaigns found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Popup */}
            {showDeletePopup && selectedCampaign && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
                    <div
                        ref={deletePopupRef}
                        className="relative bg-white border border-gray-300 rounded-2xl shadow-2xl shadow-blue-300 p-6 w-96"
                    >
                        <button
                            onClick={handleCloseDeletePopup}
                            className="absolute top-4 right-1 text-gray-500 hover:text-gray-700 bg-white"
                        >
                            <IoClose size={22} />
                        </button>

                        <h2 className="text-lg font-bold mb-4 text-black">
                            Delete Campaign {selectedCampaign.name}?
                        </h2>
                        <p className="mb-4 text-gray-700">
                            Are you sure you want to delete this campaign? This action cannot be undone.
                        </p>

                        <div className="flex justify-end gap-2">
                            <button
                                onClick={handleCloseDeletePopup}
                                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteCampaign}
                                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Status Popup */}
            {showEditPopup && selectedCampaign && (
                <div className="fixed inset-0 flex items-center  justify-center bg-black/30 backdrop-blur-sm z-50">
                    <div
                        ref={editPopupRef}
                        className="relative bg-white border border-gray-300 rounded-2xl shadow-2xl shadow-blue-300 p-6 w-md"
                    >
                        <button
                            onClick={handleCloseEditPopup}
                            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 bg-white"
                        >
                            <IoClose size={22} />
                        </button>

                        <h2 className="text-lg font-bold mb-4 text-black">
                            Edit Status - {selectedCampaign.campaignname}
                        </h2>
                        <div className="grid grid-cols-2 gap-2 ">
                            {statusOptions.map((option) => (
                                <button
                                    key={option.name}
                                    onClick={() => handleStatusChange(option.name)}
                                    className={`px-3 py-1 rounded-full text-sm font-medium ${option.color} hover:scale-105 transition`}
                                >
                                    {option.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Message Popup */}
            {showMessagePopup && selectedMessageCampaign && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
                    <div
                        ref={messagePopupRef}
                        className="relative bg-white border border-gray-300 rounded-2xl shadow-2xl shadow-blue-300 p-6 w-[400px] max-w-full"
                    >
                        <button
                            onClick={handleCloseMessagePopup}
                            className="absolute top-4 right-1 text-gray-500 hover:text-gray-700 bg-white"
                        >
                            <IoClose size={22} />
                        </button>

                        <h2 className="text-lg font-bold mb-4 text-black">
                            {selectedMessageCampaign.campaignname} : Full Message
                        </h2>
                        <div
                            className="text-gray-700 whitespace-pre-wrap break-words"
                            dangerouslySetInnerHTML={{ __html: selectedMessageCampaign.message }}
                        >
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button
                                onClick={handleCopyMessage}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Copy Message
                            </button>
                            <button
                                onClick={handleCloseMessagePopup}
                                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Deduct Credit Popup */}
            {showDeductCreditPopup && selectedCampaign && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
                    <div
                        ref={deductCreditPopupRef}
                        className="relative bg-white border border-gray-300 rounded-2xl shadow-2xl shadow-blue-300 p-6 w-96"
                    >
                        <button
                            onClick={handleCloseDeductCreditPopup}
                            className="absolute top-4 right-1 text-gray-500 hover:text-gray-700 bg-white"
                        >
                            <IoClose size={22} />
                        </button>

                        <h2 className="text-lg font-bold mb-4 text-black">
                            Deduct Credits for "{selectedCampaign.campaignname}"
                        </h2>
                        <p className="mb-4 text-gray-700">
                            Enter the amount of credits to deduct from the user who submitted this campaign.
                        </p>
                        <input
                            type="number"
                            value={deductAmount}
                            onChange={(e) => setDeductAmount(e.target.value)}
                            placeholder="Enter amount"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 text-black"
                        />

                        <div className="flex justify-end gap-2">
                            <button
                                onClick={handleCloseDeductCreditPopup}
                                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeductCredits}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Deduct Credits
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile Number Popup */}
            {showMobileNumberPopup && selectedMobileNumberCampaign && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
                    <div
                        ref={mobileNumberPopupRef}
                        className="relative bg-white border border-gray-300 rounded-2xl shadow-2xl shadow-blue-300 p-6 w-[400px] max-w-full"
                    >
                        <button
                            onClick={handleCloseMobileNumberPopup}
                            className="absolute top-4 right-1 text-gray-500 hover:text-gray-700 bg-white"
                        >
                            <IoClose size={22} />
                        </button>

                        <h2 className="text-lg font-bold mb-4 text-black">
                            {selectedMobileNumberCampaign.campaignname} : Mobile Numbers
                        </h2>
                        <div className="text-gray-700 whitespace-pre-wrap break-words">
                            {selectedMobileNumberCampaign.mobienumbers}
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button
                                onClick={handleCopyMobileNumbers}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Copy Numbers
                            </button>
                            <button
                                onClick={handleCloseMobileNumberPopup}
                                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Button Details Popup */}
            {showButtonDetailsPopup && selectedButtonCampaign && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
                    <div
                        ref={buttonDetailsPopupRef}
                        className="relative bg-white border border-gray-300 rounded-2xl shadow-2xl shadow-blue-300 p-6 w-96"
                    >
                        <button
                            onClick={handleCloseButtonDetailsPopup}
                            className="absolute top-4 right-1 text-gray-500 hover:text-gray-700 bg-white"
                        >
                            <IoClose size={22} />
                        </button>

                        <h2 className="text-lg font-bold mb-4 text-black">
                            Button Details for "{selectedButtonCampaign.campaignname}"
                        </h2>
                        <div className="mb-2">
                            <p className="font-semibold text-black">Status:</p>
                            <p className="text-gray-700">{selectedButtonCampaign.status}</p>
                        </div>
                        <div className="mb-2">
                            <p className="font-semibold text-black">Button Title:</p>
                            <p className="text-gray-700">{selectedButtonCampaign.buttonTitle}</p>
                        </div>
                        <div className="mb-2">
                            <p className="font-semibold text-black">Button URL:</p>
                            <p className="text-gray-700 break-words">{selectedButtonCampaign.buttonUrl}</p>
                        </div>
                        <div className="mb-4">
                            <p className="font-semibold text-black">Button Number:</p>
                            <p className="text-gray-700">{selectedButtonCampaign.buttonNumber}</p>
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                onClick={handleCloseButtonDetailsPopup}
                                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Download Options Popup */}
            {showDownloadOptionsPopup && selectedDownloadCampaign && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
                    <div
                        ref={downloadOptionsPopupRef}
                        className="relative bg-white border border-gray-300 rounded-2xl shadow-2xl shadow-blue-300 p-6 w-96"
                    >
                        <button
                            onClick={handleCloseDownloadOptionsPopup}
                            className="absolute top-4 right-1 text-gray-500 hover:text-gray-700 bg-white"
                        >
                            <IoClose size={22} />
                        </button>

                        <h2 className="text-lg font-bold mb-4 text-black">
                            Download Files for "{selectedDownloadCampaign.campaignname}"
                        </h2>
                        <div className="mb-2">
                            <p className="font-semibold text-black">Status:</p>
                            <p className="text-gray-700">{selectedDownloadCampaign.status}</p>
                        </div>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={handleDownloadImage}
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                            >
                                Download Image(s)
                            </button>
                            <button
                                onClick={handleDownloadCSV}
                                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                            >
                                Download CSV(s)
                            </button>
                            <button
                                onClick={handleCloseDownloadOptionsPopup}
                                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllCampaign;
