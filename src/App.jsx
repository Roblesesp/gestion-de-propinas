import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Toaster } from '@/components/ui/toaster';
import Dashboard from '@/components/Dashboard';
import Settings from '@/components/Settings';
import History from '@/components/History';
import Navigation from '@/components/Navigation';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'settings':
        return <Settings />;
      case 'history':
        return <History />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <>
      <Helmet>
        <title>Gestión de Propinas - Sistema de Reparto</title>
        <meta name="description" content="Sistema profesional para gestionar y repartir propinas en hostelería de forma justa y transparente" />
      </Helmet>
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900">
        <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <main className="container mx-auto px-4 py-8">
          {renderPage()}
        </main>
        <Toaster />
      </div>
    </>
  );
}

export default App;