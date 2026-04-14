import React, { useState, useEffect } from 'react';
import { auth, onAuthStateChanged, User } from './firebase';
import AuthScreen from './components/AuthScreen';
import GroundBar from './components/GroundBar';
import HomeScreen from './components/HomeScreen';
import UploadScreen from './components/UploadScreen';
import EditorScreen from './components/EditorScreen';
import UsersScreen from './components/UsersScreen';
import SettingsScreen from './components/SettingsScreen';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, MessageCircle, Instagram, Mail } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-500 font-medium">Loading PhotoApp...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen />;
      case 'add':
        return <UploadScreen onSuccess={() => setActiveTab('home')} />;
      case 'edit':
        return <EditorScreen />;
      case 'users':
        return <UsersScreen />;
      case 'support':
        return (
          <div className="pb-20 pt-8 px-6 max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <h1 className="text-3xl font-bold text-gray-900">Contact Support</h1>
              <p className="text-gray-500">We're here to help you with any issues.</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <a 
                href="tel:7609897114"
                className="flex items-center space-x-4 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:bg-gray-50 transition-all group"
              >
                <div className="p-3 bg-green-50 rounded-xl text-green-600 group-hover:bg-green-100 transition-colors">
                  <Phone size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Call Us</p>
                  <p className="text-lg font-semibold text-gray-900">7609897114</p>
                </div>
              </a>

              <a 
                href="https://wa.me/7609897114"
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-4 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:bg-gray-50 transition-all group"
              >
                <div className="p-3 bg-green-500 rounded-xl text-white group-hover:bg-green-600 transition-colors">
                  <MessageCircle size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">WhatsApp</p>
                  <p className="text-lg font-semibold text-gray-900">7609897114</p>
                </div>
              </a>

              <a 
                href="https://instagram.com/mortyx_suman_04"
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-4 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:bg-gray-50 transition-all group"
              >
                <div className="p-3 bg-pink-50 rounded-xl text-pink-600 group-hover:bg-pink-100 transition-colors">
                  <Instagram size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Instagram</p>
                  <p className="text-lg font-semibold text-gray-900">mortyx suman 04</p>
                </div>
              </a>

              <a 
                href="mailto:support@photoapp.com"
                className="flex items-center space-x-4 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:bg-gray-50 transition-all group"
              >
                <div className="p-3 bg-blue-50 rounded-xl text-blue-600 group-hover:bg-blue-100 transition-colors">
                  <Mail size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email</p>
                  <p className="text-lg font-semibold text-gray-900">support@photoapp.com</p>
                </div>
              </a>
            </div>
          </div>
        );
      case 'settings':
        return <SettingsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <main className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
      
      <GroundBar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
