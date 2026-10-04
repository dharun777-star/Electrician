import React, { createContext, useContext, useState, useEffect } from 'react';
import { businessService } from '../services/businessService';

const DEFAULT_PROFILE = {
  businessName: 'R. NIPEKSHA',
  ownerName: 'J. RAJAMANICKAM',
  phone: '+91 98422 12345',
  email: 'contact@rnipeksha.com',
  address: '104 Electrical Works Street, Coimbatore, Tamil Nadu - 641012',
  timezone: 'Asia/Kolkata',
  currency: 'INR'
};

const BusinessProfileContext = createContext(null);

export function BusinessProfileProvider({ children }) {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const data = await businessService.getProfile();
      if (data && data.businessName) {
        setProfile({
          ...DEFAULT_PROFILE,
          ...data
        });
      }
    } catch (err) {
      // Keep robust defaults
      console.warn('Using default business profile:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const updateProfile = async (updatedData) => {
    const saved = await businessService.updateProfile(updatedData);
    setProfile(prev => ({ ...prev, ...saved }));
    return saved;
  };

  return (
    <BusinessProfileContext.Provider value={{ profile, updateProfile, loading, reloadProfile: fetchProfile }}>
      {children}
    </BusinessProfileContext.Provider>
  );
}

export function useBusinessProfile() {
  const context = useContext(BusinessProfileContext);
  if (!context) {
    return {
      profile: DEFAULT_PROFILE,
      updateProfile: async () => {},
      loading: false,
      reloadProfile: async () => {}
    };
  }
  return context;
}
