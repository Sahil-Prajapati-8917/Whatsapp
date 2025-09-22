import useSWR from 'swr';
import axios from 'axios';

const fetcher = (url) => {
    const token = localStorage.getItem('token');
    return axios.get(url, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    }).then(res => res.data);
};

export const useDashboardStats = () => {
    const { data, error, isLoading, mutate } = useSWR(
        `${import.meta.env.VITE_API_URL}/api/auth/dashboard-stats`,
        fetcher,
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: true,
            dedupingInterval: 5000, // Cache for 5 seconds
        }
    );

    return {
        dashboardStats: data || {
            runningCampaign: "00",
            pendingCampaign: "00",
            totalCampaigns: "00",
            accountCount: "00",
            resellerCount: "00",
            userCount: "00",
        },
        isLoading,
        error,
        mutate
    };
};
