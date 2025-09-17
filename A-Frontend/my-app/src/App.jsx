import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AllCampaign from './pages/AllCampaign.jsx';
import CreateAccount from './pages/CreateAccount.jsx';
import ManageUser from './pages/ManageUser.jsx';
import Suspicious from './pages/Suspicious.jsx';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';

function App() {
  return (
    <>
      <Toaster />
      <BrowserRouter>
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto">
              <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/allCampaign" element={<AllCampaign />} />
                <Route path="/createAccount" element={<CreateAccount />} />
                <Route path="/manageUser" element={<ManageUser />} />
                <Route path="/suspicious" element={<Suspicious />} />
                <Route path="*" element={<div>404 Not Found</div>} />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </>
  );
}

export default App;
