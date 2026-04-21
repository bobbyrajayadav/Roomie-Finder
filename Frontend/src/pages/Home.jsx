import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, MapPin, Building, ShieldCheck, Zap, Heart, ArrowRight, Star } from 'lucide-react';

const Home = () => {
  const [location, setLocation] = useState('');
  const [roomType, setRoomType] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.append('location', location);
    if (roomType) params.append('roomType', roomType);
    
    navigate(`/properties?${params.toString()}`);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  const features = [
    {
      icon: ShieldCheck,
      title: "Verified Listings",
      desc: "No more fake photos. Every listing is directly verified and linked to property owners.",
      color: "text-blue-500",
      bg: "bg-blue-50"
    },
    {
      icon: Zap,
      title: "Zero Brokerage",
      desc: "Save your pocket money. Connect directly with owners without paying any middleman fees.",
      color: "text-amber-500",
      bg: "bg-amber-50"
    },
    {
      icon: Heart,
      title: "Student Friendly",
      desc: "Find rooms specifically filtered for student needs near colleges and universities.",
      color: "text-pink-500",
      bg: "bg-pink-50"
    }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[120px]" 
          />
          <motion.div 
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute -bottom-20 -left-20 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[100px]" 
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-brand-200 text-xs font-bold uppercase tracking-widest mb-6">
              <Star size={14} fill="currentColor" />
              Trusted by 5,000+ Students
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.1]">
              Find Your Perfect <br />
              <span className="text-gradient">Space</span> Away From Home
            </h1>
            
            <p className="mt-6 text-lg md:text-xl text-brand-100 max-w-2xl mx-auto mb-12 opacity-80 leading-relaxed">
              Skip the broker. Discover student-friendly rooms, flats, and PGs directly from owners near your campus.
            </p>

            {/* Redesigned Search Bar */}
            <div className="max-w-4xl mx-auto">
              <div className="glass-card-dark rounded-3xl p-3 shadow-2xl">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-2">
                  <div className="flex-1 relative group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-400 transition-colors">
                      <MapPin size={20} />
                    </div>
                    <input 
                      type="text" 
                      placeholder="Where do you want to live?" 
                      className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 outline-none transition-all placeholder:text-slate-500"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                  
                  <div className="w-full md:w-56 relative group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-brand-400 transition-colors">
                      <Building size={20} />
                    </div>
                    <select 
                      className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-2xl py-4 pl-12 pr-8 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 outline-none transition-all appearance-none cursor-pointer"
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value)}
                    >
                      <option value="" className="bg-slate-900">Any Property</option>
                      <option value="PG" className="bg-slate-900">PG (Paying Guest)</option>
                      <option value="Flat" className="bg-slate-900">Entire Flat</option>
                      <option value="Room" className="bg-slate-900">Shared Room</option>
                    </select>
                  </div>

                  <button 
                    type="submit" 
                    className="btn-primary flex items-center justify-center gap-2 group whitespace-nowrap px-8 w-full md:w-auto py-4"
                  >
                    Explore Now
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-extrabold text-white mb-4"
            >
              Why Students Trust Roomie Finder?
            </motion.h2>
            <div className="w-20 h-1.5 bg-brand-600 mx-auto rounded-full" />
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {features.map((feature, idx) => (
              <motion.div 
                key={idx}
                variants={itemVariants}
                className="group p-8 rounded-3xl glass-card-dark border border-white/5 hover:border-brand-500/50 hover:shadow-2xl hover:shadow-brand-500/20 transition-all duration-300"
              >
                <div className={`w-14 h-14 ${feature.bg} ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-300 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Trust Stats / Section */}
      <section className="py-16 bg-brand-900/40 backdrop-blur-xl border-y border-white/10 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
           <Building size={400} />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
             <div>
               <div className="text-4xl font-bold mb-1">500+</div>
               <div className="text-brand-300 text-sm font-medium uppercase tracking-wider">Properties</div>
             </div>
             <div>
               <div className="text-4xl font-bold mb-1">2k+</div>
               <div className="text-brand-300 text-sm font-medium uppercase tracking-wider">Happy Students</div>
             </div>
             <div>
               <div className="text-4xl font-bold mb-1">0%</div>
               <div className="text-brand-300 text-sm font-medium uppercase tracking-wider">Brokerage</div>
             </div>
             <div>
               <div className="text-4xl font-bold mb-1">15+</div>
               <div className="text-brand-300 text-sm font-medium uppercase tracking-wider">Cities</div>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
