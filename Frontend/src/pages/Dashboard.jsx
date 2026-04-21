import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import imageCompression from 'browser-image-compression';
import { io } from 'socket.io-client';
import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('properties');
  
  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editPropertyId, setEditPropertyId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    roomType: 'PG',
    rent: '',
    location: '',
    amenities: '',
    isAvailable: true
  });

  // Inbox State
  const [inbox, setInbox] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const socketRef = useRef(null);
  const chatBottomRef = useRef(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (user.role !== 'PropertyOwner') {
      navigate('/');
    } else {
      fetchMyProperties();
    }
    // eslint-disable-next-line
  }, [user, navigate]);

  const fetchMyProperties = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/properties/me`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setProperties(data);
    } catch (error) {
      console.error('Error fetching properties', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (activeTab === 'inbox') {
      fetchInbox();
      
      if (!socketRef.current) {
         socketRef.current = io(import.meta.env.VITE_API_URL);
         socketRef.current.emit('register_user', user._id);
         
         socketRef.current.on('receive_message', (msg) => {
            setChatMessages(prev => {
              const newMsgs = [...prev, msg];
              setTimeout(() => { chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, 100);
              return newMsgs;
            });
            fetchInbox();
         });
      }
    }
    return () => {
      // Disconnect handled optionally, or keep open while mounted
    }
    // eslint-disable-next-line
  }, [activeTab]);

  const fetchInbox = async () => {
    try {
       const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/chat/inbox`, {
         headers: { Authorization: `Bearer ${user.token}` }
       });
       setInbox(data);
    } catch (e) { console.error(e); }
  };

  const openConversation = async (contactId, propertyId, contactName, propertyTitle) => {
     setSelectedChat({ contactId, propertyId, contactName, propertyTitle });
     try {
       const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/chat/${propertyId}/${contactId}`, {
         headers: { Authorization: `Bearer ${user.token}` }
       });
       setChatMessages(data);
       setTimeout(() => { chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, 100);
     } catch(e) { console.error(e); }
  };

  const handleSendOwnerMessage = (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !socketRef.current || !selectedChat) return;

    const messageData = {
      senderId: user._id,
      receiverId: selectedChat.contactId,
      propertyId: selectedChat.propertyId,
      text: newMsg
    };

    setChatMessages((prev) => {
      const newMsgs = [...prev, { ...messageData, createdAt: new Date().toISOString(), _id: Date.now() }];
      setTimeout(() => { chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, 100);
      return newMsgs;
    });
    socketRef.current.emit('send_message', messageData);
    setNewMsg('');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Image upload state
  const [images, setImages] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('roomType', formData.roomType);
      formDataToSend.append('rent', formData.rent);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('amenities', formData.amenities); 
      formDataToSend.append('isAvailable', formData.isAvailable);

      if (images && images.length > 0) {
        const options = {
          maxSizeMB: 0.2, // Compressed down to max 200KB per image for extreme speed
          maxWidthOrHeight: 1200,
          useWebWorker: true,
        };
        for (let i = 0; i < images.length; i++) {
          try {
            const compressedFile = await imageCompression(images[i], options);
            formDataToSend.append('images', compressedFile);
          } catch (err) {
            console.error("Compression failed, using original file", err);
            formDataToSend.append('images', images[i]);
          }
        }
      }

      if (editPropertyId) {
        await axios.put(`${import.meta.env.VITE_API_URL}/api/properties/${editPropertyId}`, formDataToSend, {
          headers: { 
            Authorization: `Bearer ${user.token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/properties`, formDataToSend, {
          headers: { 
            Authorization: `Bearer ${user.token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
      }

      closeForm();
      fetchMyProperties();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving listing');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEdit = (property) => {
    setEditPropertyId(property._id);
    setFormData({
      title: property.title || '',
      description: property.description || '',
      roomType: property.roomType || 'PG',
      rent: property.rent || '',
      location: property.location || '',
      amenities: property.amenities ? property.amenities.join(', ') : '',
      isAvailable: property.isAvailable !== undefined ? property.isAvailable : true
    });
    setImages([]);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this listing?")) {
      try {
        await axios.delete(`${import.meta.env.VITE_API_URL}/api/properties/${id}`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        fetchMyProperties();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting listing');
      }
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditPropertyId(null);
    setFormData({
      title: '', description: '', roomType: 'PG', rent: '', location: '', amenities: '', isAvailable: true
    });
    setImages([]);
  };

  if (loading) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="min-h-screen pt-32 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col lg:flex-row lg:justify-between items-start lg:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Owner Dashboard</h1>
            <p className="text-slate-300 mt-1">Manage your property listings directly.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            <div className="flex gap-1 glass-card-dark rounded-lg p-1 shadow-sm border border-white/10 w-full sm:w-auto">
              <button onClick={() => setActiveTab('properties')} className={`flex-1 sm:flex-none px-4 py-2 text-sm md:text-base font-bold rounded-lg transition-all ${activeTab === 'properties' ? 'bg-brand/20 text-brand-300' : 'text-slate-400 hover:bg-white/5'}`}>My Properties</button>
              <button onClick={() => setActiveTab('inbox')} className={`flex-1 sm:flex-none px-4 py-2 text-sm md:text-base font-bold rounded-lg transition-all ${activeTab === 'inbox' ? 'bg-brand/20 text-brand-300' : 'text-slate-400 hover:bg-white/5'}`}>Inbox</button>
            </div>
            {activeTab === 'properties' && (
              <button 
                onClick={() => {
                  if (showForm) {
                    closeForm();
                  } else {
                    setShowForm(true);
                  }
                }}
                className="w-full sm:w-auto bg-brand text-white px-6 py-2 rounded-lg font-medium hover:bg-brand-dark transition-colors shadow-sm"
              >
                {showForm ? 'Cancel' : '+ Add New Listing'}
              </button>
            )}
          </div>
        </div>

        <AnimatePresence mode="wait">
        {activeTab === 'properties' ? (
          <motion.div
            key="properties-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >

        {/* Add Property Form */}
        <AnimatePresence>
        {showForm && (
          <motion.div 
            key="add-form"
            initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
            animate={{ opacity: 1, height: 'auto', overflow: 'visible' }}
            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
            transition={{ duration: 0.4 }}
            className="glass-card-dark rounded-2xl shadow-2xl p-8 mb-8 border-white/10"
          >
            <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-4">
              {editPropertyId ? 'Update Listing' : 'Create New Listing'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                  <input type="text" name="title" required value={formData.title} onChange={handleInputChange} className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-md py-2 px-3 focus:ring-brand focus:border-brand" placeholder="e.g. Spacious PG near Jain College" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Location / Address</label>
                  <input type="text" name="location" required value={formData.location} onChange={handleInputChange} className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-md py-2 px-3 focus:ring-brand focus:border-brand" placeholder="123 Main St, Area" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Room Type</label>
                  <select name="roomType" value={formData.roomType} onChange={handleInputChange} className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-md py-2 px-3 focus:ring-brand focus:border-brand">
                    <option value="PG" className="bg-slate-900">PG</option>
                    <option value="Flat" className="bg-slate-900">Flat</option>
                    <option value="Room" className="bg-slate-900">Single Room</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Monthly Rent (₹)</label>
                  <input type="number" name="rent" required value={formData.rent} onChange={handleInputChange} className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-md py-2 px-3 focus:ring-brand focus:border-brand" placeholder="5000" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                <textarea name="description" required rows="4" value={formData.description} onChange={handleInputChange} className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-md py-2 px-3 focus:ring-brand focus:border-brand" placeholder="Detailed description of the property..."></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Amenities</label>
                <input type="text" name="amenities" value={formData.amenities} onChange={handleInputChange} className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-md py-2 px-3 focus:ring-brand focus:border-brand" placeholder="WiFi, AC, Laundry (comma separated)" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Property Images (Max 5)</label>
                <input type="file" multiple accept="image/*" onChange={(e) => setImages(e.target.files)} className="w-full border border-slate-700 bg-slate-800/50 text-slate-300 rounded-md py-2 px-3 focus:ring-brand focus:border-brand file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-500/20 file:text-brand-300 hover:file:bg-brand-500/30" />
                <p className="text-xs text-slate-500 mt-1">First image will be the cover photo. {editPropertyId && "Leave empty to keep existing images."}</p>
              </div>

              {editPropertyId && (
                <div className="flex items-center gap-2 bg-slate-800/50 p-4 rounded-md border border-slate-700">
                  <input type="checkbox" id="isAvailable" name="isAvailable" checked={formData.isAvailable} onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })} className="w-5 h-5 text-brand-500 focus:ring-brand accent-brand cursor-pointer bg-slate-900 border-slate-700" />
                  <label htmlFor="isAvailable" className="text-sm font-medium text-white cursor-pointer">Property is currently available</label>
                  <p className="text-xs text-slate-400 ml-auto">Uncheck if the room is filled/rented out.</p>
                </div>
              )}

              <div className="flex justify-end pt-4 border-t border-white/10">
                <button 
                  type="submit" 
                  disabled={submitLoading}
                  className="bg-brand text-white font-medium py-2 px-8 rounded-md transition-colors hover:bg-brand-dark shadow-md disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {submitLoading 
                    ? 'Processing...' 
                    : (editPropertyId ? 'Save Changes' : 'Publish Listing')}
                </button>
              </div>
            </form>
          </motion.div>
        )}
        </AnimatePresence>

        {/* Listings Data Grid */}
        <h2 className="text-xl font-bold text-white mb-6">Your Properties ({properties.length})</h2>
        <div className="grid grid-cols-1 gap-6">
          {properties.length === 0 && !showForm && (
            <div className="text-center py-20 glass-card-dark rounded-2xl shadow-sm border border-white/10">
              <p className="text-slate-400">You haven't listed any properties yet.</p>
              <button onClick={() => setShowForm(true)} className="text-brand-400 font-medium mt-2 hover:underline">Click here to add one.</button>
            </div>
          )}
          {properties.map(property => (
            <div key={property._id} className="glass-card-dark p-6 rounded-2xl shadow-sm border border-white/10 flex flex-col md:flex-row gap-6 items-center">
              <div className="w-full md:w-48 h-32 bg-slate-800 rounded-lg overflow-hidden flex items-center justify-center">
                {property.images && property.images.length > 0 ? (
                  <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-slate-500 text-sm">No Image</span>
                )}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-white">{property.title}</h3>
                    <p className="text-slate-400 flex items-center mt-1">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      {property.location}
                    </p>
                  </div>
                  <span className="bg-brand-500/20 text-brand-300 px-3 py-1 rounded-full text-sm font-medium">{property.roomType}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <span className="text-brand-400 font-bold text-lg">₹{property.rent}/mo</span>
                  <span className={`text-xs px-2 py-1 flex items-center rounded-md font-medium ml-4 ${property.isAvailable ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 text-slate-300'}`}>
                    {property.isAvailable ? 'Available' : 'Rented'}
                  </span>
                </div>
              </div>
              <div className="flex md:flex-col gap-2">
                <button onClick={() => handleEdit(property)} className="text-slate-300 hover:text-white bg-slate-800/50 hover:bg-slate-700 px-4 py-2 rounded-md transition-colors text-sm font-medium cursor-pointer">Edit</button>
                <button onClick={() => handleDelete(property._id)} className="text-red-400 hover:text-white hover:bg-red-500/50 bg-slate-800/50 px-4 py-2 rounded-md transition-colors text-sm font-medium cursor-pointer">Delete</button>
              </div>
            </div>
          ))}
        </div>
        </motion.div>
        ) : (
          <motion.div 
            key="inbox-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="glass-card-dark rounded-2xl shadow-sm border border-white/10 flex flex-col md:flex-row overflow-hidden min-h-[600px] md:h-[600px]"
          >
            {/* Sidebar Inbox List */}
            <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-white/10 bg-slate-900/50 flex flex-col h-[300px] md:h-auto shrink-0">
              <h2 className="text-lg font-bold text-white p-4 border-b border-white/10 bg-slate-900/80 shrink-0">Recent Messages</h2>
              <div className="overflow-y-auto flex-1">
                {inbox.length === 0 && <p className="text-center text-slate-400 p-6 text-sm">No new messages from students.</p>}
                {inbox.map((chat) => (
                  <div 
                    key={chat._id.contactId + chat._id.propertyId} 
                    onClick={() => openConversation(chat._id.contactId, chat._id.propertyId, chat.contact.name, chat.property.title)}
                    className={`p-4 border-b border-white/5 cursor-pointer transition-colors ${selectedChat?.contactId === chat._id.contactId && selectedChat?.propertyId === chat._id.propertyId ? 'bg-brand-500/20 border-l-4 border-l-brand-400' : 'hover:bg-slate-800/50 border-l-4 border-l-transparent'}`}
                  >
                    <p className="font-bold text-white truncate flex items-center justify-between">
                       {chat.contact.name}
                       <span className="text-[10px] font-normal text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                         {new Date(chat.lastMessageDate).toLocaleDateString()}
                       </span>
                    </p>
                    <p className="text-xs text-brand-300 font-medium truncate mb-1">Re: {chat.property.title}</p>
                    <p className="text-sm text-slate-400 truncate">{chat.lastMessage}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Main Chat Window */}
            <div className="w-full md:w-2/3 flex flex-col bg-slate-900/20 flex-1 h-[500px] md:h-auto">
              {selectedChat ? (
                <>
                  <div className="p-4 border-b border-white/10 bg-slate-900/80 flex justify-between items-center shadow-sm z-10">
                    <div>
                      <h3 className="font-bold text-white flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                        {selectedChat.contactName}
                      </h3>
                      <p className="text-xs text-slate-400">Inquiry for: {selectedChat.propertyTitle}</p>
                    </div>
                  </div>
                  
                  <div className="flex-1 p-6 overflow-y-auto space-y-4">
                    {chatMessages.map((msg) => (
                      <div key={msg._id} className={`flex ${msg.senderId === user._id ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] rounded-2xl px-5 py-2.5 text-sm shadow-sm ${msg.senderId === user._id ? 'bg-brand-600 text-white rounded-br-none' : 'bg-slate-800 border border-white/10 text-slate-200 rounded-bl-none'}`}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                    <div ref={chatBottomRef} className="h-1"></div>
                  </div>

                  <form onSubmit={handleSendOwnerMessage} className="p-4 bg-slate-900/80 border-t border-white/10 flex gap-3">
                    <input type="text" required value={newMsg} onChange={(e) => setNewMsg(e.target.value)} placeholder="Type a reply to student..." className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-full py-3 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all" />
                    <button type="submit" disabled={!newMsg.trim()} className="bg-brand-600 text-white px-6 py-2.5 rounded-full font-bold hover:bg-brand-500 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
                      Send
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                  <svg className="w-16 h-16 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" /></svg>
                  <p className="font-medium text-lg text-slate-400">Inbox Empty or No Conversation Selected</p>
                  <p className="text-sm">Click on a student's message from the left to start replying.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default Dashboard;
