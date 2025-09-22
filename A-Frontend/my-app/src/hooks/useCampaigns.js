import useSWR from 'swr';
import axios from 'axios';

const fetcher = (url) => {
    const token = localStorage.getItem('token');
    return axios.get(url, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    }).then(res => {
        // Process the campaigns data similar to the original fetchCampaigns function
        const campaignsWithButtonInfo = res.data.campaigns.map(campaign => {
            const determinedCampaignType = campaign.campaign_type
                ? campaign.campaign_type
                : (campaign.deductedCredits > 0 ? "with_button" : "without_button");

            return {
                ...campaign,
                campaign_type: determinedCampaignType,
                ...(determinedCampaignType === "with_button" && {
                    buttonTitle: campaign.button_title || "N/A",
                    buttonUrl: campaign.button_url || "N/A",
                    buttonNumber: campaign.button_number || "N/A",
                }),
                fileUrls: campaign.fileUrls ? campaign.fileUrls.map(url => `${import.meta.env.VITE_API_URL}${url.startsWith('/') ? url : '/' + url}`) : []
            };
        });
        return campaignsWithButtonInfo;
    });
};

export const useCampaigns = () => {
    const { data, error, isLoading, mutate } = useSWR(
        `${import.meta.env.VITE_API_URL}/api/auth/a_campaigns`,
        fetcher,
        {
            revalidateOnFocus: false,
            revalidateOnReconnect: true,
            dedupingInterval: 5000, // Cache for 5 seconds
        }
    );

    return {
        campaigns: data || [],
        isLoading,
        error,
        mutate
    };
};
