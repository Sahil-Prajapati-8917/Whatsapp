import useSWR from 'swr';

const fetcher = (url) => {
    const token = localStorage.getItem('token');
    return fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    }).then(res => {
        if (!res.ok) {
            return res.json().then(errorData => {
                throw new Error(errorData.error || 'Failed to fetch suspicious activities.');
            });
        }
        return res.json();
    });
};

export const useSuspiciousActivities = () => {
    const { data, error, isLoading, mutate } = useSWR(
        `${import.meta.env.VITE_API_URL}/api/auth/suspiciousactivity`,
        fetcher,
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: true,
            dedupingInterval: 5000, // Cache for 5 seconds
        }
    );

    return {
        activities: data?.activities || [],
        isLoading,
        error,
        mutate
    };
};
