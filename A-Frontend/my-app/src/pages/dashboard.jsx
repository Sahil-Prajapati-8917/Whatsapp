// src/components/Dashboard.js
import { useDashboardStats } from "../hooks/useDashboardStats";

const Dashboard = () => {
    // Use SWR for data fetching
    const { dashboardStats } = useDashboardStats();

    const stats = [
        { title: "Running Campaign", value: dashboardStats.runningCampaign },
        { title: "Pending Campaign", value: dashboardStats.pendingCampaign },
        { title: "Total", value: dashboardStats.totalCampaigns },
        { title: "Account", value: dashboardStats.accountCount },
        { title: "Reseller", value: dashboardStats.resellerCount },
        { title: "User", value: dashboardStats.userCount },
    ];

    const StatCard = ({ title, value }) => (
        <div className="bg-blue-500 text-white rounded-md p-6 flex flex-col justify-between h-32 
                        shadow-2xl shadow-blue-500/50 transition duration-300 hover:scale-105 hover:shadow-amber-100/60">
            <h3 className="text-lg font-medium">{title}</h3>
            <p className="text-4xl font-bold mt-2">{value}</p>
        </div>
    );

    return (
        <div className="flex  h-screen ">
            {/* Sidebar */}
            {/* Main Content */}
            <div className="flex-1 flex flex-col bg-gray-100">
                {/* Header */}

                {/* Dashboard Title */}
                <div>
                    <h2 className="text-3xl font-bold text-black px-8 py-8">Dashboard</h2>
                </div>

                {/* Stats Grid */}
                <main className="py-1 p-8 flex-1 overflow-y-auto">
                    
                  
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6">
                            {stats.map((stat, index) => (
                                <StatCard key={index} title={stat.title} value={stat.value} />
                            ))}
                        </div>
                
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
