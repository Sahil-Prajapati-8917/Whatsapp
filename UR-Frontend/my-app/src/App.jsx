// File: my-app/src/App.jsx
import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/dashboard.jsx';
import Withbutton from './pages/withbutton.jsx';
import Withoutbutton from './pages/withoutbutton.jsx';
import Login from './pages/Login.jsx';
import CreateAccount from './pages/createaccount.jsx';
import ManageUser from './pages/manageuser.jsx';
import Profile from './pages/profile.jsx';
import Campaign from './pages/campaign.jsx';
// import SuspiciousActivity from './pages/SuspiciousActivity.jsx'; // Import the new component
import PrivateRoute from './components/PrivateRoute.jsx';
import './App.css';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const currentPath = window.location.pathname;
  const isLoginPage = currentPath === '/';

  if (isLoginPage) {
    return (
      <>
        <Toaster />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="*" element={<PrivateRoute><div>404 Not Found</div></PrivateRoute>} />
          </Routes>
        </BrowserRouter>
      </>
    );
  }

  return (
    <>
      <Toaster />
      <BrowserRouter>
        <div className="flex  ">
          {/* Sidebar */}
          <Sidebar isOpen={isSidebarOpen} onClose={toggleSidebar} />

          {/* Main content area */}
          <div className={`flex flex-col flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64 md:ml-0' : 'ml-0'}`}>
            {/* Header */}
            <Header toggleSidebar={toggleSidebar} />

            {/* Page content */}
            <main className="  p-4 w-screen  md:pl-64 md:mt-[4%] mt-[10%]"> 
              <Routes>
                <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                <Route path="/withoutbutton" element={<PrivateRoute><Withoutbutton /></PrivateRoute>} />
                <Route path="/withbutton" element={<PrivateRoute><Withbutton /></PrivateRoute>} />
                <Route path="/createaccount" element={<PrivateRoute><CreateAccount /></PrivateRoute>} />
                <Route path="/manageuser" element={<PrivateRoute><ManageUser /></PrivateRoute>} />
                <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
                <Route path="/campaign" element={<PrivateRoute><Campaign /></PrivateRoute>} />
                {/* <Route path="/suspiciousactivity" element={<PrivateRoute><SuspiciousActivity /></PrivateRoute>} /> New route */}
                <Route path="*" element={<PrivateRoute><div>404 Not Found</div></PrivateRoute>} />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </>
  );
}

export default App;
