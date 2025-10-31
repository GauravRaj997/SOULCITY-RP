import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Users, Shield, Heart, Zap } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Users,
      title: 'Gangs',
      description: 'Join powerful gangs and build your criminal empire in SoulCity.',
      color: 'text-red-500'
    },
    {
      icon: Shield,
      title: 'Police Department',
      description: 'Serve and protect as part of LSPD or BCSO with organized ranks.',
      color: 'text-blue-500'
    },
    {
      icon: Heart,
      title: 'Emergency Services',
      description: 'Save lives as a dedicated EMS professional in SoulCity.',
      color: 'text-green-500'
    },
    {
      icon: Zap,
      title: 'Dynamic Experience',
      description: 'Experience immersive roleplay with an active community.',
      color: 'text-yellow-500'
    },
  ];

  return (
    <div className="bg-gradient-to-b from-soul-dark via-soul-mid to-soul-dark min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-20 right-10 w-72 h-72 bg-soul-bright rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-10 w-72 h-72 bg-soul-light rounded-full blur-3xl"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="text-soul-text-primary">SoulCity</span>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-soul-bright to-soul-light"> RP</span>
          </h1>

          <p className="text-xl md:text-2xl text-soul-text-secondary mb-8 leading-relaxed">
            Welcome to the ultimate roleplay experience. Choose your path, build your empire,
            <br className="hidden md:inline" />
            and become a legend in SoulCity.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/factions')}
                className="px-8 py-3 bg-gradient-to-r from-soul-bright to-soul-light hover:from-soul-light hover:to-soul-bright text-soul-dark font-bold rounded-lg transform hover:scale-105 transition"
              >
                Enter Factions
              </button>
            ) : (
              <>
                <button
                  onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
                  className="px-8 py-3 bg-soul-btn hover:bg-soul-btn-hover text-white font-bold rounded-lg transform hover:scale-105 transition"
                >
                  Get Started
                </button>
                <button
                  onClick={() => window.scrollTo({ top: window.innerHeight + 100, behavior: 'smooth' })}
                  className="px-8 py-3 border-2 border-soul-bright text-soul-bright hover:bg-soul-mid font-bold rounded-lg transform hover:scale-105 transition"
                >
                  Learn More
                </button>
              </>
            )}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-soul-bright rounded-full flex justify-center">
            <div className="w-1 h-2 bg-soul-bright rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-soul-dark">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center text-soul-text-primary mb-16">
            Choose Your Path
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="group p-6 bg-soul-mid hover:bg-soul-darker border border-soul-bright border-opacity-30 hover:border-opacity-100 rounded-xl transition-all duration-300 transform hover:-translate-y-2 hover:shadow-lg hover:shadow-soul-bright/50"
                >
                  <div className={`${feature.color} mb-4 transform group-hover:scale-110 transition`}>
                    <Icon size={40} />
                  </div>
                  <h3 className="text-xl font-bold text-soul-text-primary mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-soul-text-secondary text-sm">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-soul-darker">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <h3 className="text-4xl font-bold text-soul-bright mb-2">500+</h3>
              <p className="text-soul-text-secondary">Active Players</p>
            </div>
            <div className="p-6 border-l border-r border-soul-mid">
              <h3 className="text-4xl font-bold text-soul-light mb-2">50+</h3>
              <p className="text-soul-text-secondary">Factions</p>
            </div>
            <div className="p-6">
              <h3 className="text-4xl font-bold text-soul-bright mb-2">24/7</h3>
              <p className="text-soul-text-secondary">Online Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-soul-dark">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-soul-text-primary mb-6">
            Ready to Join SoulCity?
          </h2>
          <p className="text-xl text-soul-text-secondary mb-8">
            Create your account today and start your journey in the most immersive roleplay experience.
          </p>
          {!isAuthenticated && (
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="px-10 py-4 bg-gradient-to-r from-soul-bright to-soul-light hover:from-soul-light hover:to-soul-bright text-soul-dark font-bold text-lg rounded-lg transform hover:scale-105 transition"
            >
              Create Account Now
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
