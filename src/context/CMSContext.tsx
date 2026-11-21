import React, { createContext, useContext, useState, useEffect } from 'react';
import { products as initialProducts } from '../data/products';
import { supabase } from '../lib/supabaseClient';

interface MaintenanceSettings {
  isMaintenanceMode: boolean;
  maintenanceTitle: string;
  maintenanceMessage: string;
  showMaintenanceWhatsApp: boolean;
  maintenanceEstimatedTime: string;
  vipAccessKey: string;
  isVipAccessEnabled: boolean;
  vipExpiresAt: string | null;
}

interface CMSContextType {
  heroHeading: string;
  heroSubtext: string;
  setHeroHeading: (text: string) => void;
  setHeroSubtext: (text: string) => void;
  ourCollectionIds: string[];
  newArrivalIds: string[];
  addToCollection: (section: 'ourCollection' | 'newArrivals', productId: string) => void;
  removeFromCollection: (section: 'ourCollection' | 'newArrivals', productId: string) => void;
  whatsappNumber: string;
  setWhatsappNumber: (num: string) => void;
  // Maintenance Mode
  isMaintenanceMode: boolean;
  maintenanceTitle: string;
  maintenanceMessage: string;
  showMaintenanceWhatsApp: boolean;
  maintenanceEstimatedTime: string;
  vipAccessKey: string;
  isVipAccessEnabled: boolean;
  vipExpiresAt: string | null;
  isVipEffectivelyActive: boolean;
  setMaintenanceMode: (enabled: boolean) => Promise<void>;
  updateMaintenanceSettings: (settings: MaintenanceSettings) => Promise<void>;
  setVipAccessKey: (key: string) => Promise<void>;
  setIsVipAccessEnabled: (enabled: boolean, expiresAt?: string | null) => Promise<void>;
  setVipExpiresAt: (expiresAt: string | null) => Promise<void>;
}

const defaultHeading = "INVITATIONS\nCRAFTED";
const defaultSubtext = "Discover bespoke invitation suites that perfectly mirror your unique personality and style. We deliver confidence and elegance to your special day effortlessly.";

const defaultMaintenanceTitle = "Under Maintenance";
const defaultMaintenanceMessage = "We are currently curating our collections and enhancing our website to give you a more refined experience. We will be back online shortly!";
const defaultVipAccessKey = "kalyanakath-vip";

const CMSContext = createContext<CMSContextType | undefined>(undefined);

export const CMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [heroHeading, setHeroHeadingState] = useState(defaultHeading);
  const [heroSubtext, setHeroSubtextState] = useState(defaultSubtext);
  const [ourCollectionIds, setOurCollectionIds] = useState<string[]>([]);
  const [newArrivalIds, setNewArrivalIds] = useState<string[]>([]);
  const [whatsappNumber, setWhatsappNumberState] = useState("919037061189");

  // Maintenance state
  const [isMaintenanceMode, setIsMaintenanceModeState] = useState<boolean>(() => {
    return localStorage.getItem('cms_maintenance_mode') === 'true';
  });
  const [maintenanceTitle, setMaintenanceTitleState] = useState<string>(() => {
    return localStorage.getItem('cms_maintenance_title') || defaultMaintenanceTitle;
  });
  const [maintenanceMessage, setMaintenanceMessageState] = useState<string>(() => {
    return localStorage.getItem('cms_maintenance_message') || defaultMaintenanceMessage;
  });
  const [showMaintenanceWhatsApp, setShowMaintenanceWhatsAppState] = useState<boolean>(() => {
    const val = localStorage.getItem('cms_maintenance_whatsapp');
    return val === null ? true : val === 'true';
  });
  const [maintenanceEstimatedTime, setMaintenanceEstimatedTimeState] = useState<string>(() => {
    return localStorage.getItem('cms_maintenance_eta') || '';
  });

  // Emergency VIP Customer Access Key & Expiry
  const [vipAccessKey, setVipAccessKeyState] = useState<string>(() => {
    return localStorage.getItem('cms_vip_access_key') || defaultVipAccessKey;
  });
  const [isVipAccessEnabled, setIsVipAccessEnabledState] = useState<boolean>(() => {
    const val = localStorage.getItem('cms_vip_access_enabled');
    return val === null ? true : val === 'true';
  });
  const [vipExpiresAt, setVipExpiresAtState] = useState<string | null>(() => {
    return localStorage.getItem('cms_vip_expires_at') || null;
  });

  // Determine if VIP is effectively active (enabled and not expired)
  const isVipExpired = vipExpiresAt ? Date.now() > new Date(vipExpiresAt).getTime() : false;
  const isVipEffectivelyActive = isVipAccessEnabled && !isVipExpired;

  useEffect(() => {
    const loadSettings = async () => {
      // First, try loading from localStorage for immediate render
      const storedHeading = localStorage.getItem('cms_hero_heading');
      if (storedHeading) setHeroHeadingState(storedHeading);
      const storedSubtext = localStorage.getItem('cms_hero_subtext');
      if (storedSubtext) setHeroSubtextState(storedSubtext);
      const storedNumber = localStorage.getItem('cms_whatsapp_number');
      if (storedNumber) setWhatsappNumberState(storedNumber);
      
      const storedCollection = localStorage.getItem('cms_our_collection');
      if (storedCollection) {
        try {
          setOurCollectionIds(JSON.parse(storedCollection));
        } catch {
          // ignore error
        }
      } else {
        setOurCollectionIds(initialProducts.filter(p => p.featured).slice(0, 4).map(p => p.id));
      }
      
      const storedArrivals = localStorage.getItem('cms_new_arrivals');
      if (storedArrivals) {
        try {
          setNewArrivalIds(JSON.parse(storedArrivals));
        } catch {
          // ignore error
        }
      } else {
        setNewArrivalIds(initialProducts.slice(0, 8).map(p => p.id));
      }

      // Then fetch from Supabase to get latest
      try {
        const { data, error } = await supabase.from('cms_settings').select('*');
        if (!error && data) {
          data.forEach(item => {
            if (item.key === 'cms_hero_heading') {
              setHeroHeadingState(item.value);
              localStorage.setItem('cms_hero_heading', item.value);
            } else if (item.key === 'cms_hero_subtext') {
              setHeroSubtextState(item.value);
              localStorage.setItem('cms_hero_subtext', item.value);
            } else if (item.key === 'cms_whatsapp_number') {
              setWhatsappNumberState(item.value);
              localStorage.setItem('cms_whatsapp_number', item.value);
            } else if (item.key === 'cms_our_collection') {
              setOurCollectionIds(item.value);
              localStorage.setItem('cms_our_collection', JSON.stringify(item.value));
            } else if (item.key === 'cms_new_arrivals') {
              setNewArrivalIds(item.value);
              localStorage.setItem('cms_new_arrivals', JSON.stringify(item.value));
            } else if (item.key === 'cms_maintenance') {
              const val = item.value;
              if (val && typeof val === 'object') {
                if (typeof val.isMaintenanceMode === 'boolean') {
                  setIsMaintenanceModeState(val.isMaintenanceMode);
                  localStorage.setItem('cms_maintenance_mode', String(val.isMaintenanceMode));
                }
                if (val.maintenanceTitle) {
                  setMaintenanceTitleState(val.maintenanceTitle);
                  localStorage.setItem('cms_maintenance_title', val.maintenanceTitle);
                }
                if (val.maintenanceMessage) {
                  setMaintenanceMessageState(val.maintenanceMessage);
                  localStorage.setItem('cms_maintenance_message', val.maintenanceMessage);
                }
                if (typeof val.showMaintenanceWhatsApp === 'boolean') {
                  setShowMaintenanceWhatsAppState(val.showMaintenanceWhatsApp);
                  localStorage.setItem('cms_maintenance_whatsapp', String(val.showMaintenanceWhatsApp));
                }
                if (val.maintenanceEstimatedTime !== undefined) {
                  setMaintenanceEstimatedTimeState(val.maintenanceEstimatedTime);
                  localStorage.setItem('cms_maintenance_eta', val.maintenanceEstimatedTime);
                }
                if (val.vipAccessKey) {
                  setVipAccessKeyState(val.vipAccessKey);
                  localStorage.setItem('cms_vip_access_key', val.vipAccessKey);
                }
                if (typeof val.isVipAccessEnabled === 'boolean') {
                  setIsVipAccessEnabledState(val.isVipAccessEnabled);
                  localStorage.setItem('cms_vip_access_enabled', String(val.isVipAccessEnabled));
                }
                if (val.vipExpiresAt !== undefined) {
                  setVipExpiresAtState(val.vipExpiresAt);
                  if (val.vipExpiresAt) {
                    localStorage.setItem('cms_vip_expires_at', val.vipExpiresAt);
                  } else {
                    localStorage.removeItem('cms_vip_expires_at');
                  }
                }
              }
            } else if (item.key === 'cms_maintenance_mode') {
              const boolVal = item.value === true || item.value === 'true';
              setIsMaintenanceModeState(boolVal);
              localStorage.setItem('cms_maintenance_mode', String(boolVal));
            } else if (item.key === 'cms_vip_access_key') {
              setVipAccessKeyState(item.value);
              localStorage.setItem('cms_vip_access_key', item.value);
            }
          });
        }
      } catch (err) {
        console.error('Failed to load settings from Supabase:', err);
      }
    };
    loadSettings();
  }, []);

  const setHeroHeading = async (text: string) => {
    setHeroHeadingState(text);
    localStorage.setItem('cms_hero_heading', text);
    try {
      await supabase.from('cms_settings').upsert({ key: 'cms_hero_heading', value: text });
    } catch (err) {
      console.error(err);
    }
  };

  const setHeroSubtext = async (text: string) => {
    setHeroSubtextState(text);
    localStorage.setItem('cms_hero_subtext', text);
    try {
      await supabase.from('cms_settings').upsert({ key: 'cms_hero_subtext', value: text });
    } catch (err) {
      console.error(err);
    }
  };

  const setWhatsappNumber = async (num: string) => {
    setWhatsappNumberState(num);
    localStorage.setItem('cms_whatsapp_number', num);
    try {
      await supabase.from('cms_settings').upsert({ key: 'cms_whatsapp_number', value: num });
    } catch (err) {
      console.error(err);
    }
  };

  const addToCollection = async (section: 'ourCollection' | 'newArrivals', productId: string) => {
    if (section === 'ourCollection') {
      const updated = [...ourCollectionIds, productId];
      const unique = Array.from(new Set(updated));
      setOurCollectionIds(unique);
      localStorage.setItem('cms_our_collection', JSON.stringify(unique));
      try {
        await supabase.from('cms_settings').upsert({ key: 'cms_our_collection', value: unique });
      } catch (err) {
        console.error(err);
      }
    } else {
      const updated = [...newArrivalIds, productId];
      const unique = Array.from(new Set(updated));
      setNewArrivalIds(unique);
      localStorage.setItem('cms_new_arrivals', JSON.stringify(unique));
      try {
        await supabase.from('cms_settings').upsert({ key: 'cms_new_arrivals', value: unique });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const removeFromCollection = async (section: 'ourCollection' | 'newArrivals', productId: string) => {
    if (section === 'ourCollection') {
      const updated = ourCollectionIds.filter(id => id !== productId);
      setOurCollectionIds(updated);
      localStorage.setItem('cms_our_collection', JSON.stringify(updated));
      try {
        await supabase.from('cms_settings').upsert({ key: 'cms_our_collection', value: updated });
      } catch (err) {
        console.error(err);
      }
    } else {
      const updated = newArrivalIds.filter(id => id !== productId);
      setNewArrivalIds(updated);
      localStorage.setItem('cms_new_arrivals', JSON.stringify(updated));
      try {
        await supabase.from('cms_settings').upsert({ key: 'cms_new_arrivals', value: updated });
      } catch (err) {
        console.error(err);
      }
    }
  };

  const setMaintenanceMode = async (enabled: boolean) => {
    setIsMaintenanceModeState(enabled);
    localStorage.setItem('cms_maintenance_mode', String(enabled));
    
    const payload = {
      isMaintenanceMode: enabled,
      maintenanceTitle,
      maintenanceMessage,
      showMaintenanceWhatsApp,
      maintenanceEstimatedTime,
      vipAccessKey,
      isVipAccessEnabled,
      vipExpiresAt
    };

    try {
      await supabase.from('cms_settings').upsert({ key: 'cms_maintenance', value: payload });
      await supabase.from('cms_settings').upsert({ key: 'cms_maintenance_mode', value: enabled });
    } catch (err) {
      console.error('Error saving maintenance mode to Supabase:', err);
    }
  };

  const setVipAccessKey = async (key: string) => {
    setVipAccessKeyState(key);
    localStorage.setItem('cms_vip_access_key', key);

    const payload = {
      isMaintenanceMode,
      maintenanceTitle,
      maintenanceMessage,
      showMaintenanceWhatsApp,
      maintenanceEstimatedTime,
      vipAccessKey: key,
      isVipAccessEnabled,
      vipExpiresAt
    };

    try {
      await supabase.from('cms_settings').upsert({ key: 'cms_maintenance', value: payload });
      await supabase.from('cms_settings').upsert({ key: 'cms_vip_access_key', value: key });
    } catch (err) {
      console.error('Error saving VIP key to Supabase:', err);
    }
  };

  const setIsVipAccessEnabled = async (enabled: boolean, expiresAt?: string | null) => {
    setIsVipAccessEnabledState(enabled);
    localStorage.setItem('cms_vip_access_enabled', String(enabled));

    const finalExpiresAt = expiresAt !== undefined ? expiresAt : vipExpiresAt;
    setVipExpiresAtState(finalExpiresAt);
    if (finalExpiresAt) {
      localStorage.setItem('cms_vip_expires_at', finalExpiresAt);
    } else {
      localStorage.removeItem('cms_vip_expires_at');
    }

    const payload = {
      isMaintenanceMode,
      maintenanceTitle,
      maintenanceMessage,
      showMaintenanceWhatsApp,
      maintenanceEstimatedTime,
      vipAccessKey,
      isVipAccessEnabled: enabled,
      vipExpiresAt: finalExpiresAt
    };

    try {
      await supabase.from('cms_settings').upsert({ key: 'cms_maintenance', value: payload });
    } catch (err) {
      console.error('Error saving VIP status to Supabase:', err);
    }
  };

  const setVipExpiresAt = async (expiresAt: string | null) => {
    setVipExpiresAtState(expiresAt);
    if (expiresAt) {
      localStorage.setItem('cms_vip_expires_at', expiresAt);
    } else {
      localStorage.removeItem('cms_vip_expires_at');
    }

    const payload = {
      isMaintenanceMode,
      maintenanceTitle,
      maintenanceMessage,
      showMaintenanceWhatsApp,
      maintenanceEstimatedTime,
      vipAccessKey,
      isVipAccessEnabled,
      vipExpiresAt: expiresAt
    };

    try {
      await supabase.from('cms_settings').upsert({ key: 'cms_maintenance', value: payload });
    } catch (err) {
      console.error('Error saving VIP expiration to Supabase:', err);
    }
  };

  const updateMaintenanceSettings = async (settings: MaintenanceSettings) => {
    setIsMaintenanceModeState(settings.isMaintenanceMode);
    setMaintenanceTitleState(settings.maintenanceTitle);
    setMaintenanceMessageState(settings.maintenanceMessage);
    setShowMaintenanceWhatsAppState(settings.showMaintenanceWhatsApp);
    setMaintenanceEstimatedTimeState(settings.maintenanceEstimatedTime);
    setVipAccessKeyState(settings.vipAccessKey);
    setIsVipAccessEnabledState(settings.isVipAccessEnabled);
    setVipExpiresAtState(settings.vipExpiresAt);

    localStorage.setItem('cms_maintenance_mode', String(settings.isMaintenanceMode));
    localStorage.setItem('cms_maintenance_title', settings.maintenanceTitle);
    localStorage.setItem('cms_maintenance_message', settings.maintenanceMessage);
    localStorage.setItem('cms_maintenance_whatsapp', String(settings.showMaintenanceWhatsApp));
    localStorage.setItem('cms_maintenance_eta', settings.maintenanceEstimatedTime);
    localStorage.setItem('cms_vip_access_key', settings.vipAccessKey);
    localStorage.setItem('cms_vip_access_enabled', String(settings.isVipAccessEnabled));
    if (settings.vipExpiresAt) {
      localStorage.setItem('cms_vip_expires_at', settings.vipExpiresAt);
    } else {
      localStorage.removeItem('cms_vip_expires_at');
    }

    try {
      await supabase.from('cms_settings').upsert({ key: 'cms_maintenance', value: settings });
      await supabase.from('cms_settings').upsert({ key: 'cms_maintenance_mode', value: settings.isMaintenanceMode });
    } catch (err) {
      console.error('Error updating maintenance settings in Supabase:', err);
    }
  };

  return (
    <CMSContext.Provider value={{
      heroHeading,
      heroSubtext,
      setHeroHeading,
      setHeroSubtext,
      ourCollectionIds,
      newArrivalIds,
      addToCollection,
      removeFromCollection,
      whatsappNumber,
      setWhatsappNumber,
      isMaintenanceMode,
      maintenanceTitle,
      maintenanceMessage,
      showMaintenanceWhatsApp,
      maintenanceEstimatedTime,
      vipAccessKey,
      isVipAccessEnabled,
      vipExpiresAt,
      isVipEffectivelyActive,
      setMaintenanceMode,
      updateMaintenanceSettings,
      setVipAccessKey,
      setIsVipAccessEnabled,
      setVipExpiresAt
    }}>
      {children}
    </CMSContext.Provider>
  );
};

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (context === undefined) {
    throw new Error('useCMS must be used within a CMSProvider');
  }
  return context;
};
