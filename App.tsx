
import React, { useState, useEffect } from 'react';
import { Car, ViewState, UserRole } from './types';
import { storageService } from './services/storageService';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import AddCar from './components/AddCar';
import CarDetails from './components/CarDetails';
import Login from './components/Login';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('LOGIN');
  const [role, setRole] = useState<UserRole>('DRIVER');
  const [cars, setCars] = useState<Car[]>([]);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const data = storageService.getCars();
    setCars(data);
  };

  const handleNavigate = (newView: ViewState) => {
    setView(newView);
    if (newView === 'LOGIN') {
      setSelectedCarId(null);
      setRole('DRIVER');
    }
  };

  const handleDriverLogin = (carId: string) => {
    setSelectedCarId(carId);
    setRole('DRIVER');
    setView('CAR_DETAILS');
  };

  const handleAdminAccess = () => {
    setRole('MANAGER');
    setView('DASHBOARD');
  };

  const handleSelectCar = (carId: string) => {
    setSelectedCarId(carId);
    setView('CAR_DETAILS');
  };

  const renderView = () => {
    switch (view) {
      case 'LOGIN':
        return (
          <Login 
            cars={cars} 
            onLoginSuccess={handleDriverLogin} 
            onAdminAccess={handleAdminAccess} 
          />
        );
      case 'DASHBOARD':
        // Double check role for security
        if (role !== 'MANAGER') return <Login cars={cars} onLoginSuccess={handleDriverLogin} onAdminAccess={handleAdminAccess} />;
        return <Dashboard cars={cars} onSelectCar={handleSelectCar} />;
      case 'ADD_CAR':
        if (role !== 'MANAGER') return <Login cars={cars} onLoginSuccess={handleDriverLogin} onAdminAccess={handleAdminAccess} />;
        return (
          <AddCar 
            onSuccess={() => {
              loadData();
              handleNavigate('DASHBOARD');
            }} 
            onCancel={() => handleNavigate('DASHBOARD')}
          />
        );
      case 'CAR_DETAILS':
        const selectedCar = cars.find(c => c.id === selectedCarId);
        if (!selectedCar) return (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm">
            <p className="text-slate-500 font-bold mb-4">لم يتم العثور على بيانات السيارة</p>
            <button onClick={() => handleNavigate('LOGIN')} className="bg-blue-600 text-white px-6 py-2 rounded-xl">العودة للرئيسية</button>
          </div>
        );
        return (
          <CarDetails 
            car={selectedCar} 
            onBack={() => handleNavigate(role === 'MANAGER' ? 'DASHBOARD' : 'LOGIN')}
            onRefresh={loadData}
          />
        );
      default:
        return <Login cars={cars} onLoginSuccess={handleDriverLogin} onAdminAccess={handleAdminAccess} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Navbar only for Manager */}
      {role === 'MANAGER' && view !== 'LOGIN' && (
        <Navbar onNavigate={handleNavigate} currentView={view} />
      )}
      
      {/* Driver Header */}
      {role === 'DRIVER' && view === 'CAR_DETAILS' && (
        <div className="bg-slate-900 text-white px-6 py-4 sticky top-0 z-50 flex justify-between items-center shadow-2xl">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="font-black text-sm tracking-widest uppercase">نظام السائقين</span>
          </div>
          <button 
            onClick={() => handleNavigate('LOGIN')}
            className="text-xs font-bold bg-white/10 hover:bg-red-500 px-4 py-2 rounded-xl transition-all"
          >
            تسجيل خروج
          </button>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {renderView()}
      </main>

      <footer className="bg-white border-t border-slate-100 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-xs font-bold tracking-widest">نظام إدارة أعطال السيارات الذكي</p>
          <p className="text-slate-300 text-[10px] mt-1 uppercase tracking-tighter">Secure Fleet Maintenance System &copy; {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
