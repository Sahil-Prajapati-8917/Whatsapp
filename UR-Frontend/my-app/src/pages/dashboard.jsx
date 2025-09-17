// src/components/Dashboard.js
import { useState, useEffect, useMemo } from "react";
import useSWR from "swr";
import { toast } from "react-hot-toast";
import fetcher from "../utils/fetcher";

const Dashboard = () => {
    const token = localStorage.getItem("token");

    const { data: campaignData, error: campaignError, isLoading: campaignsLoading } = useSWR(
        token ? `${import.meta.env.VITE_API_URL}/api/auth/campaigns` : null,
        fetcher
    );

    const { data: creditsData, error: creditsError, isLoading: creditsLoading } = useSWR(
        token ? `${import.meta.env.VITE_API_URL}/api/auth/credits` : null,
        fetcher
    );

    useEffect(() => {
        if (!token) {
            toast.error("Please log in to view dashboard data.");
        }
    }, [token]);

    useEffect(() => {
        if (campaignError) {
            toast.error(campaignError.message || "Failed to fetch campaigns");
            console.error("Error fetching campaigns:", campaignError);
        }
        if (creditsError) {
            toast.error(creditsError.message || "Failed to fetch credits");
            console.error("Error fetching credits:", creditsError);
        }
    }, [campaignError, creditsError]);

    const campaignStats = useMemo(() => {
        const stats = {
            running: 0,
            pending: 0,
            sent: 0,
            failed: 0,
            delivered: 0,
            completed: 0,
            cancelled: 0,
            total: 0,
        };

        if (campaignData && Array.isArray(campaignData.campaigns)) {
            const campaigns = campaignData.campaigns;
            stats.total = campaigns.length;
            campaigns.forEach(campaign => {
                if (campaign.status === "running") stats.running++;
                else if (campaign.status === "pending") stats.pending++;
                else if (campaign.status === "sent") stats.sent++;
                else if (campaign.status === "failed") stats.failed++;
                else if (campaign.status === "delivered") stats.delivered++;
                else if (campaign.status === "completed") stats.completed++;
                else if (campaign.status === "Cancelled") stats.cancelled++;
            });
        }
        return stats;
    }, [campaignData]);

    const totalCredits = useMemo(() => {
        return creditsData?.credits || 0;
    }, [creditsData]);

    const stats = [
        { title: "Running Campaign", value: campaignStats.running },
        { title: "Pending Campaign", value: campaignStats.pending },
        { title: "Completed", value: campaignStats.completed },
        { title: "Cancelled", value: campaignStats.cancelled },
        { title: "Total Credit", value: totalCredits },
        { title: "Total Campaigns", value: campaignStats.total },
    ];

    const StatCard = ({ title, value }) => (
        <div className="bg-blue-500 text-white rounded-md p-6 flex flex-col justify-between h-32 
                        shadow-2xl shadow-blue-500/50 transition duration-300 hover:scale-105 hover:shadow-amber-100/60">
            <h3 className="text-lg font-medium">{title}</h3>
            <p className="text-4xl font-bold mt-2">{value}</p>
        </div>
    );

    if (campaignsLoading || creditsLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-gray-100">
                <p className="text-xl text-gray-700">Loading dashboard ...</p>
            </div>
        );
    }

    return (
        <div className="flex mt-5 h-screen overflow-hidden">
            {/* Sidebar */}
            {/* <Sidebar /> */}

            {/* Main Content */}
            <div className="flex-1 flex flex-col ">
                {/* Header */}
                {/* <Header /> */}

                {/* Dashboard Title */}
                <div>
                    <h2 className="text-3xl font-bold text-black px-8 py-8">Dashboard</h2>
                </div>

                {/* Stats Grid */}
                <main className="py-1 p-8 flex-1 overflow-y-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {stats.map((stat, index) => (
                            <div key={index}>
                                <StatCard title={stat.title} value={stat.value} />
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
