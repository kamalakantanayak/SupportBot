import React from 'react';
import { Home, PlusSquare, Edit3, Users, Settings, MessageCircle } from 'lucide-react';
import { cn } from '../lib/utils';

interface GroundBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function GroundBar({ activeTab, setActiveTab }: GroundBarProps) {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'add', icon: PlusSquare, label: 'Add' },
    { id: 'edit', icon: Edit3, label: 'Edit' },
    { id: 'users', icon: Users, label: 'Users' },
    { id: 'support', icon: MessageCircle, label: 'Support' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 flex justify-between items-center z-50">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={cn(
            "flex flex-col items-center justify-center space-y-1 transition-colors",
            activeTab === tab.id ? "text-blue-600" : "text-gray-500 hover:text-gray-700"
          )}
        >
          <tab.icon size={24} />
          <span className="text-[10px] font-medium">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
