import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AllCampaign from './pages/AllCampaign.jsx';
import CreateAccount from './pages/CreateAccount.jsx';
import ManageUser from './pages/ManageUser.jsx';
import Suspicious from './pages/Suspicious.jsx';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

function App() {
  return (
    <BrowserRouter>
      <Toaster /> {/* Render Toaster once at the top level */}
      <AppContent />
    </BrowserRouter>
  );
}

function AppContent() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/';
  
  return (
    <div className="flex h-screen">
      {!isLoginPage && <Sidebar />}
      {!isLoginPage && <Header />}
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<main className="p-4 w-screen md:pl-64 md:mt-[4%] mt-[10%]"><Dashboard /></main>} />
          <Route path="/allCampaign" element={<main className="p-4 w-screen md:pl-64 md:mt-[4%] mt-[10%]"><AllCampaign /></main>} />
          <Route path="/createAccount" element={<main className="p-4 w-screen md:pl-64 md:mt-[4%] mt-[10%]"><CreateAccount /></main>} />
          <Route path="/manageUser" element={<main className="p-4 w-screen md:pl-64 md:mt-[4%] mt-[10%]"><ManageUser /></main>} />
          <Route path="/suspicious" element={<main className="p-4 w-screen md:pl-64 md:mt-[4%] mt-[10%]"><Suspicious /></main>} />
        </Route>
        <Route path="*" element={<div>404 Not Found</div>} /> {/* Catch-all route at the end */}
      </Routes>
    </div>
  );
}

export default App;
