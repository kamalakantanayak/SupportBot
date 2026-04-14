import React from 'react';
import { auth, signOut } from '../firebase';
import { LogOut, FileText, Briefcase, Shield, ChevronRight, User } from 'lucide-react';

export default function SettingsScreen() {
  const handleLogout = () => {
    signOut(auth);
  };

  const SettingItem = ({ icon: Icon, label, onClick }: any) => (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-gray-50 rounded-lg text-gray-600">
          <Icon size={20} />
        </div>
        <span className="font-medium text-gray-700">{label}</span>
      </div>
      <ChevronRight size={18} className="text-gray-400" />
    </button>
  );

  return (
    <div className="pb-20 pt-4 px-4 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <div className="bg-blue-600 rounded-3xl p-6 text-white flex items-center space-x-4 shadow-lg shadow-blue-200">
        <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
          {auth.currentUser?.photoURL ? (
            <img src={auth.currentUser.photoURL} alt="Profile" className="w-full h-full rounded-full object-cover" />
          ) : (
            <User size={32} />
          )}
        </div>
        <div>
          <p className="text-lg font-bold">{auth.currentUser?.displayName || 'User'}</p>
          <p className="text-blue-100 text-sm">{auth.currentUser?.email}</p>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-2">General</p>
        <SettingItem icon={Briefcase} label="Project Info" onClick={() => alert('Project: PhotoApp v1.0')} />
        <SettingItem icon={FileText} label="Terms & Conditions" onClick={() => alert('Terms: Be nice, share cool photos.')} />
        <SettingItem icon={Shield} label="Privacy Policy" onClick={() => alert('Privacy: Your data is secure with Firebase.')} />
      </div>

      <div className="space-y-3">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-2">Account</p>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 p-4 bg-red-50 rounded-2xl border border-red-100 text-red-600 font-bold hover:bg-red-100 transition-colors"
        >
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </div>

      <div className="text-center py-4">
        <p className="text-xs text-gray-400">App Version 1.0.0</p>
      </div>
    </div>
  );
}
