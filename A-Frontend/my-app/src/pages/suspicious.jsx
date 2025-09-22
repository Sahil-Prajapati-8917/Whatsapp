// File: src/pages/suspicious.jsx
import { useState, useEffect } from "react";
import { CiSearch } from "react-icons/ci";
import toast from "react-hot-toast";
import { useSuspiciousActivities } from "../hooks/useSuspiciousActivities";

const Suspicious = () => {
    const [searchTerm, setSearchTerm] = useState("");

    // Use SWR for data fetching
    const { activities, isLoading, error } = useSuspiciousActivities();

    const filteredActivities = activities.filter((activity) => {
        const searchTermLower = searchTerm.toLowerCase();
        return Object.values(activity).some(value =>
            String(value).toLowerCase().includes(searchTermLower)
        );
    });

    return (
        <div className="flex  h-screen">

            <div className="flex-1 flex flex-col">

                <div className="flex-1 flex flex-col p-4 overflow-hidden">
                    <div className="flex items-center justify-between mb-3">
                        <h1 className="text-xl font-bold text-black">Suspicious Campaigns</h1>
                    </div>

                    {/* Search Input with Icon */}
                    <div className="mb-4 ml-auto relative">
                        <CiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-lg" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search..."
                            className="w-80 pl-10 pr-3 py-2 border border-gray-400 rounded-full focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                    </div>


                    {/* Table */}
                    <div className="flex-1 overflow-auto bg-white rounded-lg">
                        <table className="w-full border-collapse text-sm border border-gray-300">
                            <thead>
                                <tr className="bg-blue-500 text-white text-left text-sm">
                                    <th className="px-2 py-1 border border-gray-300">Sr.No</th>
                                    <th className="px-2 py-1 border border-gray-300">Name</th>
                                    <th className="px-2 py-1 border border-gray-300">Mobile No</th>
                                    <th className="px-2 py-1 border border-gray-300">Typed Number</th>
                                    <th className="px-2 py-1 border border-gray-300">Pasted Number</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr>
                                        <td colSpan="5" className="px-2 py-1 text-center text-gray-500">Loading suspicious activities...</td>
                                    </tr>
                                ) : error ? (
                                    <tr>
                                        <td colSpan="5" className="px-2 py-1 text-center text-red-500">Error: {error}</td>
                                    </tr>
                                ) : filteredActivities.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-2 py-1 text-center text-black">No suspicious activities found.</td>
                                    </tr>
                                ) : (
                                    filteredActivities.map((activity, index) => (
                                        <tr key={activity._id} className="hover:bg-gray-100 text-black">
                                            <td className="px-2 py-1 border border-gray-300">{index + 1}</td>
                                            <td className="px-2 py-1 border border-gray-300">{activity.campaignname}</td>
                                            <td className="px-2 py-1 border border-gray-300">{activity.mobile_number}</td>
                                            <td className="px-2 py-1 border border-gray-300">{activity.typed_numbers}</td>
                                            <td className="px-2 py-1 border border-gray-300">{activity.pasted_numbers}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Suspicious;
