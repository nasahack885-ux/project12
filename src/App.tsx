import React, { useState } from 'react';
import { Routes, Route, BrowserRouter } from 'react-router-dom';
import { Header } from './components/Layout/Header';
import { Sidebar } from './components/Layout/Sidebar';
import { Dashboard } from './components/Dashboard/Dashboard';
import { AnalysisPage } from './components/Pages/AnalysisPage';
import { AlertsPage } from './components/Pages/AlertsPage';
import { ReportsPage } from './components/Pages/ReportsPage';
import { ChatPage } from './components/Pages/ChatPage';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-800">
        <Header sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <Sidebar isOpen={sidebarOpen} />
        
        <main className={`transition-all duration-300 pt-16 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
          <div className="container mx-auto px-4 py-6 h-[calc(100vh-64px)]">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/chat/:conversationId" element={<ChatPage />} />
              <Route path="/analysis" element={<AnalysisPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/reports" element={<ReportsPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
