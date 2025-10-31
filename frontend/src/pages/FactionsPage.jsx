import React, { useState } from 'react';
import GangsSection from '../components/Factions/Gangs/GangsSection';
import PDSection from '../components/Factions/PD/PDSection';
import EMSSection from '../components/Factions/EMS/EMSSection';

export default function FactionsPage() {
  const [activeTab, setActiveTab] = useState('gangs');

  return (
    <div className="min-h-screen bg-gradient-to-b from-soul-dark to-soul-mid py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Navigation Tabs */}
        <div className="flex gap-4 mb-12 border-b border-soul-mid pb-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab('gangs')}
            className={`px-6 py-2 font-semibold rounded-lg whitespace-nowrap transition ${
              activeTab === 'gangs'
                ? 'bg-soul-bright text-soul-dark'
                : 'text-soul-text-secondary hover:text-soul-bright border border-soul-mid'
            }`}
          >
            🔴 Gangs
          </button>
          <button
            onClick={() => setActiveTab('pd')}
            className={`px-6 py-2 font-semibold rounded-lg whitespace-nowrap transition ${
              activeTab === 'pd'
                ? 'bg-soul-bright text-soul-dark'
                : 'text-soul-text-secondary hover:text-soul-bright border border-soul-mid'
            }`}
          >
            🚔 Police
          </button>
          <button
            onClick={() => setActiveTab('ems')}
            className={`px-6 py-2 font-semibold rounded-lg whitespace-nowrap transition ${
              activeTab === 'ems'
                ? 'bg-soul-bright text-soul-dark'
                : 'text-soul-text-secondary hover:text-soul-bright border border-soul-mid'
            }`}
          >
            🚑 EMS
          </button>
        </div>

        {/* Content */}
        {activeTab === 'gangs' && <GangsSection />}
        {activeTab === 'pd' && <PDSection />}
        {activeTab === 'ems' && <EMSSection />}
      </div>
    </div>
  );
}