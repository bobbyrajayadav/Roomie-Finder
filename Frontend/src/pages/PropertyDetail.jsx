import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { io } from 'socket.io-client';
import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showContact, setShowContact] = useState(false);
  
  // Chat States
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const socketRef = useRef(null);
  const chatBottomRef = useRef(null);

  useEffect(() => {
    if (showChat && user && property) {
      socketRef.current = io(import.meta.env.VITE_API_URL);
      socketRef.current.emit('register_user', user._id);

      socketRef.current.on('receive_message', (message) => {
        setMessages((prev) => [...prev, message]);
        scrollToBottom();
      });

      fetchChatHistory();

      return () => {
        if (socketRef.current) socketRef.current.disconnect();
      };
    }
    // eslint-disable-next-line
  }, [showChat, property]);

  const fetchChatHistory = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/chat/${id}/${property.owner._id}`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setMessages(data);
      scrollToBottom();
    } catch (error) {
      console.error("Error fetching chat history", error);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socketRef.current) return;

    const messageData = {
      senderId: user._id,
      receiverId: property.owner._id,
      propertyId: id,
      text: newMessage
    };

    setMessages((prev) => [...prev, { ...messageData, createdAt: new Date().toISOString(), _id: Date.now() }]);
    socketRef.current.emit('send_message', messageData);
    setNewMessage('');
    scrollToBottom();
  };

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/properties/${id}`);
        setProperty(data);
      } catch (error) {
        console.error("Error fetching details", error);
      }
      setLoading(false);
    };

    fetchPropertyDetails();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand"></div></div>;
  if (!property) return <div className="text-center py-20 text-xl font-medium">Property not found.</div>;

  return (
    <div className="min-h-screen pt-32 pb-16">
      {/* Property Header Banner */}
      <div className="glass-card-dark border-b border-white/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-brand-500/20 text-brand-300 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">{property.roomType}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${property.isAvailable ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {property.isAvailable ? 'Available' : 'Occupied'}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">{property.title}</h1>
              <p className="text-slate-400 flex items-center text-lg">
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {property.location}
              </p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-4xl font-extrabold text-brand-400">₹{property.rent}</p>
              <p className="text-slate-500 font-medium">Per Month</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Photos Container */}
          <div className="bg-slate-800/50 rounded-2xl h-96 flex items-center justify-center border border-white/10 shadow-sm overflow-hidden text-slate-500 relative group">
            {property.images && property.images.length > 0 ? (
              <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            ) : (
              <div className="text-center">
                <svg className="w-16 h-16 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <span>No images uploaded</span>
              </div>
            )}
            
            {property.images && property.images.length > 1 && (
              <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-lg text-sm font-bold shadow-lg">
                1 / {property.images.length}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="glass-card-dark p-8 rounded-2xl shadow-sm border border-white/10">
            <h2 className="text-2xl font-bold text-white mb-4">About This Space</h2>
            <p className="text-slate-300 whitespace-pre-line leading-relaxed text-lg">{property.description}</p>
          </div>

          {/* Amenities */}
          <div className="glass-card-dark p-8 rounded-2xl shadow-sm border border-white/10">
            <h2 className="text-2xl font-bold text-white mb-6">Amenities Included</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-8">
              {property.amenities?.map((amenity, idx) => (
                <div key={idx} className="flex items-center text-slate-300">
                  <svg className="w-5 h-5 mr-3 text-green-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  <span className="font-medium text-lg">{amenity}</span>
                </div>
              ))}
              {(!property.amenities || property.amenities.length === 0) && (
                <p className="text-slate-500 italic">No specific amenities listed.</p>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          {/* Owner Details Card */}
          <div className="glass-card-dark p-8 rounded-2xl shadow-xl border border-white/10">
            <h3 className="text-lg font-bold text-white mb-6 border-b border-white/10 pb-4">Interested?</h3>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 bg-linear-to-br from-brand-400 to-brand-600 text-white rounded-full flex items-center justify-center text-xl font-bold shadow-md">
                {property.owner?.name?.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-white text-lg">{property.owner?.name}</p>
                <p className="text-slate-400 text-sm">Property Owner</p>
              </div>
            </div>
            
            {showContact ? (
              <div className="bg-slate-800/50 rounded-xl p-4 space-y-3 border border-slate-700">
                <p className="text-white flex items-center gap-3 font-medium">
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  {property.owner?.phone}
                </p>
                <p className="text-white flex items-center gap-3 font-medium">
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  {property.owner?.email}
                </p>
              </div>
            ) : (
              <button 
                onClick={() => {
                  if (user) {
                    setShowContact(true);
                  } else {
                    navigate('/login');
                  }
                }}
                className="w-full bg-brand-600 text-white py-3 px-4 rounded-xl font-bold hover:bg-brand-500 transition-all shadow-md focus:ring-2 focus:ring-brand focus:ring-offset-2 focus:ring-offset-slate-900"
              >
                {user ? 'Reveal Contact Info' : 'Log in to Contact'}
              </button>
            )}

            <div className="mt-4">
               {user && property && user._id === property.owner?._id ? (
                 <div className="bg-brand-500/10 border border-brand-500/30 p-4 rounded-xl text-center shadow-sm">
                   <svg className="w-6 h-6 text-brand-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
                   <p className="text-brand-400 font-bold text-sm">You own this property.</p>
                   <p className="text-slate-400 text-xs mt-1">Please visit your Dashboard to view and reply to student messages.</p>
                 </div>
               ) : (
                 <AnimatePresence mode="wait">
                   {showChat ? (
                      <motion.div 
                        key="chat-box"
                        initial={{ opacity: 0, height: 0, y: -20 }} 
                        animate={{ opacity: 1, height: '24rem', y: 0 }} 
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                        className="glass-card-dark border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col"
                      >
                         <div className="bg-brand-600/90 text-white px-4 py-3 font-bold flex justify-between items-center shadow-sm z-10 border-b border-white/10">
                            <div className="flex items-center gap-2">
                               <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                               <span>Live Chat with {property.owner?.name.split(' ')[0]}</span>
                            </div>
                            <button onClick={() => setShowChat(false)} className="hover:text-gray-200 transition-colors">
                               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                         </div>
                         <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-900/40 relative">
                            {messages.length === 0 && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 p-6 text-center">
                                <svg className="w-12 h-12 mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                                <p className="text-sm font-medium">Send a message to start chatting instantly!</p>
                              </div>
                            )}
                            {messages.map((msg) => (
                              <div key={msg._id} className={`flex ${msg.senderId === user?._id ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-sm ${msg.senderId === user?._id ? 'bg-brand-600 text-white rounded-br-none' : 'bg-slate-800 border border-white/10 text-slate-200 rounded-bl-none'}`}>
                                  {msg.text}
                                </div>
                              </div>
                            ))}
                            <div ref={chatBottomRef} className="h-1"></div>
                         </div>
                         <form onSubmit={handleSendMessage} className="p-3 bg-slate-900/80 border-t border-white/10 flex gap-2">
                            <input type="text" required value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type your message..." className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all" />
                            <button type="submit" disabled={!newMessage.trim()} className="bg-brand-600 text-white p-2.5 rounded-full hover:bg-brand-500 transition-colors flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed">
                              <svg className="w-4 h-4 ml-0.5 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                            </button>
                         </form>
                      </motion.div>
                   ) : (
                      <motion.button 
                        key="chat-button"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        onClick={() => {
                         if (user) { setShowChat(true); } else { navigate('/login'); }
                      }} className="w-full bg-brand-500/10 text-brand-300 border border-brand-500/30 py-3 px-4 rounded-xl font-bold hover:bg-brand-500/20 transition-all shadow-sm flex items-center justify-center gap-2">
                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                         {user ? 'Chat Live with Owner' : 'Log in to Live Chat'}
                      </motion.button>
                   )}
                 </AnimatePresence>
               )}
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="glass-card-dark p-6 rounded-2xl shadow-xl border border-white/10 flex flex-col">
             <h3 className="text-lg font-bold text-white mb-4 h-auto">Location Preview</h3>
             <div className="w-full h-48 rounded-xl overflow-hidden bg-slate-800 flex-1 border border-slate-700">
               <iframe
                 title="Google Maps Location Preview"
                 width="100%"
                 height="100%"
                 frameBorder="0"
                 scrolling="no"
                 marginHeight="0"
                 marginWidth="0"
                 src={`https://maps.google.com/maps?q=${encodeURIComponent(property.location)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
               ></iframe>
             </div>
             <p className="text-xs text-slate-500 mt-3 text-center">Map centers on the provided location string.</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;
