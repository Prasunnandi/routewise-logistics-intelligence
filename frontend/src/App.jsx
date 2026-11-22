import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DispatchMapReroute from './pages/DispatchMapReroute';
import DriverPerformanceView from './pages/DriverPerformanceView';
import { api } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dispatch');
  const [stats, setStats] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = async () => {
    const data = await api.getOverviewStats();
    setStats(data);
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchStats();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onRefresh={handleRefresh} isRefreshing={isRefreshing} stats={stats} />
        
        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {activeTab === 'dispatch' && <DispatchMapReroute onStatsUpdated={fetchStats} />}
          {activeTab === 'drivers' && <DriverPerformanceView />}
        </main>
      </div>
    </div>
  );
}
