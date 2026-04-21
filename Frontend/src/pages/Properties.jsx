import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';

const Properties = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter States
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') || '');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('roomType') || '');

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (locationFilter) params.append('location', locationFilter);
      if (typeFilter) params.append('roomType', typeFilter);
      
      // Update URL silently
      setSearchParams(params, { replace: true });

      const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/api/properties?${params.toString()}`);
      setProperties(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch properties');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProperties();
    // eslint-disable-next-line
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchProperties();
  };

  return (
    <div className="min-h-screen pt-32 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Filter Section */}
        <div className="glass-card-dark rounded-2xl shadow-sm p-6 mb-8 border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-6">Find Your Space</h1>
          <form onSubmit={handleFilterSubmit} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-300 mb-1">Location</label>
              <input 
                type="text" 
                className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-lg py-2 px-4 focus:ring-brand focus:border-brand transition-colors"
                placeholder="e.g. Near campus"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
              />
            </div>
            <div className="w-full md:w-64">
              <label className="block text-sm font-medium text-slate-300 mb-1">Room Type</label>
              <select 
                className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-lg py-2 px-4 focus:ring-brand focus:border-brand transition-colors cursor-pointer"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="" className="bg-slate-900">All Types</option>
                <option value="PG" className="bg-slate-900">PG</option>
                <option value="Flat" className="bg-slate-900">Flat</option>
                <option value="Room" className="bg-slate-900">Single Room</option>
              </select>
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full md:w-auto bg-brand hover:bg-brand-dark text-white font-medium py-2 px-8 rounded-lg transition-colors shadow-sm">
                Apply Filters
              </button>
            </div>
          </form>
        </div>

        {/* Results Section */}
        {error && (
          <div className="bg-red-500/10 border-l-4 border-red-500 p-4 rounded-md mb-8">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.length === 0 ? (
              <div className="col-span-full text-center py-12 glass-card-dark rounded-2xl border border-white/10">
                <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5">
                  <svg className="w-12 h-12 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <h3 className="text-lg font-medium text-white">No properties found</h3>
                <p className="text-slate-400 mt-1">Try adjusting your filters to find what you're looking for.</p>
              </div>
            ) : (
              properties.map((property) => (
                <Link to={`/property/${property._id}`} key={property._id} className="glass-card-dark rounded-2xl shadow-sm border border-white/10 overflow-hidden hover:shadow-2xl hover:shadow-brand-500/20 transition-all group cursor-pointer flex flex-col">
                  {/* Image Placeholder */}
                  <div className="h-48 bg-slate-800 relative overflow-hidden border-b border-white/5">
                    {property.images && property.images.length > 0 ? (
                      <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-brand-500/10 text-brand-300/30">
                        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      </div>
                    )}
                    <div className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-slate-200 border border-white/10 shadow-sm">
                      {property.roomType}
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg text-white line-clamp-1">{property.title}</h3>
                      <p className="text-brand-400 font-bold whitespace-nowrap ml-4">₹{property.rent} <span className="text-xs text-slate-500 font-normal">/mo</span></p>
                    </div>
                    
                    <div className="flex items-center text-slate-400 text-sm mb-4">
                      <svg className="w-4 h-4 mr-1 pb-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                      <span className="line-clamp-1">{property.location}</span>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4 flex-1">
                      {property.amenities && property.amenities.slice(0, 3).map((amenity, idx) => (
                        <span key={idx} className="bg-white/5 text-slate-300 text-xs px-2 py-1 rounded-md border border-white/5">{amenity}</span>
                      ))}
                      {property.amenities && property.amenities.length > 3 && (
                        <span className="bg-white/5 text-slate-300 text-xs px-2 py-1 rounded-md border border-white/5">+{property.amenities.length - 3} more</span>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-brand-500/20 text-brand-300 font-bold flex items-center justify-center text-sm mr-2 border border-brand-500/30">
                          {property.owner?.name?.charAt(0) || 'O'}
                        </div>
                        <span className="text-sm text-slate-400">{property.owner?.name || 'Owner'}</span>
                      </div>
                      <button className="text-brand-400 text-sm font-medium hover:text-brand-300 transition-colors">
                        View Details →
                      </button>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Properties;
