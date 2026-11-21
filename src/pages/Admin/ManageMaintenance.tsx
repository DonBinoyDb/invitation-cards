import { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { 
  Wrench, 
  ShieldAlert, 
  CheckCircle2, 
  ExternalLink, 
  Save, 
  MessageCircle, 
  Clock, 
  Eye, 
  AlertTriangle,
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  Sparkles,
  Share2,
  Hourglass,
  Ban
} from 'lucide-react';

const ManageMaintenance = () => {
  const {
    isMaintenanceMode,
    maintenanceTitle,
    maintenanceMessage,
    showMaintenanceWhatsApp,
    maintenanceEstimatedTime,
    vipAccessKey,
    isVipAccessEnabled,
    vipExpiresAt,
    setMaintenanceMode,
    updateMaintenanceSettings,
    setVipAccessKey,
    setIsVipAccessEnabled
  } = useCMS();

  const [localTitle, setLocalTitle] = useState(maintenanceTitle);
  const [localMessage, setLocalMessage] = useState(maintenanceMessage);
  const [localShowWhatsApp, setLocalShowWhatsApp] = useState(showMaintenanceWhatsApp);
  const [localEstimatedTime, setLocalEstimatedTime] = useState(maintenanceEstimatedTime);
  const [localVipKey, setLocalVipKey] = useState(vipAccessKey);
  const [localIsVipEnabled, setLocalIsVipEnabled] = useState(isVipAccessEnabled);
  const [localVipExpiresAt, setLocalVipExpiresAt] = useState<string | null>(vipExpiresAt);
  const [selectedDuration, setSelectedDuration] = useState<string>('manual');

  const [isToggling, setIsToggling] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copiedLink, setCopiedLink] = useState<'collections' | 'home' | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    setLocalTitle(maintenanceTitle);
    setLocalMessage(maintenanceMessage);
    setLocalShowWhatsApp(showMaintenanceWhatsApp);
    setLocalEstimatedTime(maintenanceEstimatedTime);
    setLocalVipKey(vipAccessKey);
    setLocalIsVipEnabled(isVipAccessEnabled);
    setLocalVipExpiresAt(vipExpiresAt);
  }, [maintenanceTitle, maintenanceMessage, showMaintenanceWhatsApp, maintenanceEstimatedTime, vipAccessKey, isVipAccessEnabled, vipExpiresAt]);

  const showNotification = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedbackMessage({ text, type });
    setTimeout(() => {
      setFeedbackMessage(null);
    }, 4000);
  };

  const handleToggleMaintenance = async () => {
    setIsToggling(true);
    const newStatus = !isMaintenanceMode;
    try {
      await setMaintenanceMode(newStatus);
      showNotification(
        newStatus 
          ? 'Maintenance Mode has been ACTIVATED. Visitors will now see the maintenance screen.' 
          : 'Maintenance Mode has been DEACTIVATED. Your website is now live for all visitors!',
        'success'
      );
    } catch {
      showNotification('Failed to update maintenance status. Please try again.', 'error');
    } finally {
      setIsToggling(false);
    }
  };

  const handleToggleVipAccess = async () => {
    const nextState = !localIsVipEnabled;
    let newExpiresAt = localVipExpiresAt;

    if (nextState) {
      // If enabling with a selected temporary preset
      if (selectedDuration === '1h') {
        newExpiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
      } else if (selectedDuration === '4h') {
        newExpiresAt = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();
      } else if (selectedDuration === '24h') {
        newExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      } else {
        newExpiresAt = null;
      }
    }

    setLocalIsVipEnabled(nextState);
    setLocalVipExpiresAt(newExpiresAt);

    try {
      await setIsVipAccessEnabled(nextState, newExpiresAt);
      showNotification(
        nextState 
          ? 'Temporary VIP Customer Link is now ENABLED. Clients with this link can view products.' 
          : 'Temporary VIP Customer Link is now DISABLED. All clients with the link will see the Under Maintenance page.', 
        'success'
      );
    } catch {
      showNotification('Failed to update VIP status.', 'error');
    }
  };

  const handleSetTemporaryDuration = async (duration: '1h' | '4h' | '24h' | 'manual') => {
    setSelectedDuration(duration);
    let expiresAt: string | null = null;
    if (duration === '1h') {
      expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    } else if (duration === '4h') {
      expiresAt = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();
    } else if (duration === '24h') {
      expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    } else {
      expiresAt = null;
    }

    setLocalVipExpiresAt(expiresAt);
    setLocalIsVipEnabled(true);
    try {
      await setIsVipAccessEnabled(true, expiresAt);
      showNotification(
        expiresAt 
          ? `VIP Link set to temporary mode! Access will automatically expire in ${duration.toUpperCase()}.` 
          : 'VIP Link set to permanent mode (active until manually disabled).', 
        'success'
      );
    } catch {
      showNotification('Failed to update expiration duration.', 'error');
    }
  };

  const handleDisableVipImmediately = async () => {
    setLocalIsVipEnabled(false);
    setLocalVipExpiresAt(null);
    try {
      await setIsVipAccessEnabled(false, null);
      showNotification('VIP Link has been DISABLED. Customers with this link will now see the Under Maintenance screen.', 'success');
    } catch {
      showNotification('Failed to disable link.', 'error');
    }
  };

  const handleGenerateRandomKey = async () => {
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const newKey = `vip-${randomSuffix}`;
    setLocalVipKey(newKey);
    try {
      await setVipAccessKey(newKey);
      showNotification(`New VIP secret key generated: ${newKey}. Previous customer links are now invalid.`, 'success');
    } catch {
      showNotification('Failed to generate key.', 'error');
    }
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const vipCollectionsUrl = `${origin}/collections?vip=${localVipKey}`;
  const vipHomeUrl = `${origin}/?vip=${localVipKey}`;

  const copyToClipboard = (text: string, type: 'collections' | 'home') => {
    navigator.clipboard.writeText(text);
    setCopiedLink(type);
    showNotification('VIP Customer link copied to clipboard!', 'success');
    setTimeout(() => setCopiedLink(null), 2500);
  };

  const handleShareWhatsApp = () => {
    const message = `Hello! Here is your exclusive private access link to view our wedding invitation collections while our website is under scheduled maintenance: ${vipCollectionsUrl}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!localTitle.trim() || !localMessage.trim()) {
      showNotification('Title and message cannot be empty.', 'error');
      return;
    }

    if (!localVipKey.trim()) {
      showNotification('VIP Access Key cannot be empty.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await updateMaintenanceSettings({
        isMaintenanceMode,
        maintenanceTitle: localTitle.trim(),
        maintenanceMessage: localMessage.trim(),
        showMaintenanceWhatsApp: localShowWhatsApp,
        maintenanceEstimatedTime: localEstimatedTime.trim(),
        vipAccessKey: localVipKey.trim(),
        isVipAccessEnabled: localIsVipEnabled,
        vipExpiresAt: localVipExpiresAt
      });
      showNotification('Maintenance & VIP settings saved successfully!', 'success');
    } catch {
      showNotification('Failed to save settings. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // Expiration info
  const isExpired = localVipExpiresAt ? Date.now() > new Date(localVipExpiresAt).getTime() : false;
  const isActuallyActive = localIsVipEnabled && !isExpired;

  const formattedExpiryTime = localVipExpiresAt ? new Date(localVipExpiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Maintenance Mode Status Alert Banner */}
      <div 
        className={`p-6 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all shadow-sm ${
          isMaintenanceMode 
            ? 'bg-amber-500/10 border-amber-300 text-amber-900' 
            : 'bg-emerald-500/10 border-emerald-300 text-emerald-900'
        }`}
      >
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl shrink-0 ${isMaintenanceMode ? 'bg-amber-500 text-white' : 'bg-emerald-600 text-white'}`}>
            {isMaintenanceMode ? <AlertTriangle size={24} /> : <CheckCircle2 size={24} />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base tracking-wide uppercase">
                {isMaintenanceMode ? 'Maintenance Mode is ACTIVE' : 'Website is LIVE & Accessible'}
              </h3>
              <span className={`inline-block w-2.5 h-2.5 rounded-full ${isMaintenanceMode ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
            </div>
            <p className="text-xs sm:text-sm mt-1 text-gray-600">
              {isMaintenanceMode 
                ? 'Public visitors see the Under Maintenance page. Only logged-in admins and clients with an active Emergency VIP Link can browse products.'
                : 'All pages, collections, and contact features are publicly accessible to customers and visitors.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
          <button
            onClick={handleToggleMaintenance}
            disabled={isToggling}
            className={`w-full sm:w-auto px-6 py-3.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-sm ${
              isMaintenanceMode
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-amber-600 hover:bg-amber-700 text-white'
            } disabled:opacity-50`}
          >
            <ShieldAlert size={16} />
            {isToggling 
              ? 'Updating...' 
              : isMaintenanceMode 
                ? 'Turn OFF Maintenance (Go Live)' 
                : 'Turn ON Maintenance Mode'}
          </button>
        </div>
      </div>

      {/* --- VIP EMERGENCY ACCESS CARD (Temporary & Enable/Disable) --- */}
      <div className={`rounded-xl shadow-lg border overflow-hidden relative transition-all ${
        isActuallyActive 
          ? 'bg-gradient-to-br from-neutral-900 via-neutral-900 to-black text-white border-brand-gold/40' 
          : 'bg-gradient-to-br from-neutral-900 to-neutral-950 text-white/80 border-gray-800'
      }`}>
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Card Header with Status Badge & Main Enable/Disable Toggle */}
        <div className="px-8 py-5 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-lg border ${
              isActuallyActive 
                ? 'bg-brand-gold/20 text-brand-gold border-brand-gold/40' 
                : 'bg-gray-800 text-gray-400 border-gray-700'
            }`}>
              <KeyRound size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h4 className="font-bold text-white text-base tracking-wide">
                  Emergency VIP Customer Access Link
                </h4>
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1.5 ${
                  isActuallyActive 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                    : 'bg-red-500/20 text-red-300 border border-red-500/40'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isActuallyActive ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`}></span>
                  {isActuallyActive ? 'LINK ACTIVE' : 'LINK DISABLED'}
                </span>
              </div>
              <p className="text-xs text-white/60 mt-1">
                {isActuallyActive 
                  ? 'Customers with this special link can view products. If disabled, they will see the Under Maintenance screen like regular users.' 
                  : 'Currently DISABLED: Anyone opening this link will see the Under Maintenance screen.'}
              </p>
            </div>
          </div>

          {/* Quick Toggle Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleVipAccess}
              className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm ${
                isActuallyActive 
                  ? 'bg-red-600/90 hover:bg-red-600 text-white' 
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isActuallyActive ? <Ban size={14} /> : <CheckCircle2 size={14} />}
              {isActuallyActive ? 'Disable VIP Link' : 'Enable VIP Link'}
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6 relative z-10">
          
          {/* Temporary Duration & Expiry Controls */}
          <div className="p-5 bg-white/5 rounded-xl border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-gold flex items-center gap-1.5">
                  <Hourglass size={15} /> Temporary Duration (Auto-Expiry)
                </span>
                <p className="text-xs text-white/60 mt-0.5">
                  Set how long this emergency link remains active before expiring automatically.
                </p>
              </div>

              {localVipExpiresAt && isActuallyActive && (
                <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3 py-1.5 rounded-md text-xs font-medium">
                  <Clock size={13} className="text-amber-400 shrink-0" />
                  <span>Expires at: <strong>{formattedExpiryTime}</strong></span>
                </div>
              )}
            </div>

            {/* Duration Preset Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleSetTemporaryDuration('1h')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
                  selectedDuration === '1h' && isActuallyActive
                    ? 'bg-brand-gold text-black border-brand-gold font-bold shadow-md'
                    : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
                }`}
              >
                1 Hour
              </button>
              <button
                type="button"
                onClick={() => handleSetTemporaryDuration('4h')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
                  selectedDuration === '4h' && isActuallyActive
                    ? 'bg-brand-gold text-black border-brand-gold font-bold shadow-md'
                    : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
                }`}
              >
                4 Hours
              </button>
              <button
                type="button"
                onClick={() => handleSetTemporaryDuration('24h')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
                  selectedDuration === '24h' && isActuallyActive
                    ? 'bg-brand-gold text-black border-brand-gold font-bold shadow-md'
                    : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
                }`}
              >
                24 Hours
              </button>
              <button
                type="button"
                onClick={() => handleSetTemporaryDuration('manual')}
                className={`py-2 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border ${
                  (selectedDuration === 'manual' || !localVipExpiresAt) && isActuallyActive
                    ? 'bg-brand-gold text-black border-brand-gold font-bold shadow-md'
                    : 'bg-white/5 hover:bg-white/10 text-white/80 border-white/10'
                }`}
              >
                No Auto-Expiry
              </button>
            </div>
          </div>

          {/* Secret Key Input & Regenerate */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-brand-gold uppercase tracking-wider mb-2">
                VIP Access Passcode Key
              </label>
              <div className="relative">
                <input 
                  type="text"
                  value={localVipKey}
                  onChange={(e) => setLocalVipKey(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                  placeholder="kalyanakath-vip"
                  className="w-full p-3.5 bg-black/60 border border-white/20 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold"
                />
              </div>
              <p className="text-[11px] text-white/50 mt-1.5">
                Allowed: lowercase letters, numbers, and hyphens. Changing or regenerating immediately revokes old links.
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleGenerateRandomKey}
                className="flex-1 p-3.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 border border-white/10"
                title="Generates a new key and invalidates previous customer links"
              >
                <RefreshCw size={13} className="text-brand-gold" />
                New Key
              </button>
              {isActuallyActive && (
                <button
                  type="button"
                  onClick={handleDisableVipImmediately}
                  className="p-3.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors border border-red-500/30"
                  title="Immediately disable customer access"
                >
                  Disable
                </button>
              )}
            </div>
          </div>

          {/* Generated Ready-to-Send Links */}
          <div className="space-y-4 pt-2">
            {/* Collections Link */}
            <div>
              <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Collections Link (Direct to Products)</span>
                <span className="text-[10px] text-brand-gold font-normal">Recommended &mdash; opens catalogue</span>
              </label>
              <div className="flex flex-col sm:flex-row items-stretch gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={vipCollectionsUrl} 
                  className={`flex-1 p-3 bg-black/80 border rounded-lg text-xs font-mono select-all ${
                    isActuallyActive ? 'border-brand-gold/40 text-brand-gold/90' : 'border-white/15 text-white/40'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(vipCollectionsUrl, 'collections')}
                  className="px-5 py-3 bg-brand-gold text-black hover:bg-amber-400 font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5 shrink-0 shadow-md"
                >
                  {copiedLink === 'collections' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedLink === 'collections' ? 'Copied Link!' : 'Copy Link'}
                </button>
                <a
                  href={vipCollectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5 shrink-0 border border-white/10"
                  title="Test link in new tab"
                >
                  <ExternalLink size={14} />
                  Test
                </a>
              </div>
            </div>

            {/* Home Link */}
            <div>
              <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Home Page VIP Link</span>
                <span className="text-[10px] text-white/50 font-normal">Opens full home page</span>
              </label>
              <div className="flex flex-col sm:flex-row items-stretch gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={vipHomeUrl} 
                  className="flex-1 p-3 bg-black/80 border border-white/15 rounded-lg text-xs font-mono text-white/70 select-all"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(vipHomeUrl, 'home')}
                  className="px-5 py-3 bg-white/15 text-white hover:bg-white/25 font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5 shrink-0 border border-white/15"
                >
                  {copiedLink === 'home' ? <Check size={14} /> : <Copy size={14} />}
                  {copiedLink === 'home' ? 'Copied!' : 'Copy Link'}
                </button>
                <a
                  href={vipHomeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5 shrink-0 border border-white/10"
                  title="Test link in new tab"
                >
                  <ExternalLink size={14} />
                  Test
                </a>
              </div>
            </div>

            {/* Quick Share to WhatsApp */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
              <div className="text-xs text-white/60">
                {!isActuallyActive ? (
                  <span className="text-red-300 font-medium flex items-center gap-1.5">
                    <Ban size={13} /> Link is currently DISABLED. Enable it before sharing with clients.
                  </span>
                ) : (
                  <span>Send this link privately to your customer via WhatsApp:</span>
                )}
              </div>
              <button
                type="button"
                disabled={!isActuallyActive}
                onClick={handleShareWhatsApp}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs px-5 py-2.5 rounded-lg uppercase tracking-wider transition-colors flex items-center gap-2 shadow-sm"
              >
                <Share2 size={14} />
                Share VIP Link on WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Configuration Card (Public Maintenance Screen) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gray-50 px-8 py-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
          <h4 className="font-bold text-gray-800 uppercase tracking-wider text-sm flex items-center gap-2">
            <Wrench size={18} className="text-brand-dark" /> Public Maintenance Page Content
          </h4>
          <a
            href="/maintenance"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-brand-gold hover:text-brand-dark flex items-center gap-1.5 transition-colors uppercase tracking-wider"
          >
            <Eye size={14} /> Preview Page <ExternalLink size={12} />
          </a>
        </div>

        <form onSubmit={handleSaveSettings} className="p-8 space-y-6">
          {/* Quick Switch Toggle */}
          <div className="p-5 bg-gray-50 rounded-lg border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="block text-sm font-bold text-gray-800 uppercase tracking-wide">
                Under Maintenance Status
              </span>
              <p className="text-xs text-gray-500 mt-1">
                Toggle whether public visitors see the maintenance page or normal website.
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleMaintenance}
              disabled={isToggling}
              className={`relative inline-flex h-8 w-16 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-dark focus:ring-offset-2 ${
                isMaintenanceMode ? 'bg-amber-500' : 'bg-gray-300'
              }`}
              role="switch"
              aria-checked={isMaintenanceMode}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  isMaintenanceMode ? 'translate-x-8' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Heading */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Page Main Title
            </label>
            <input 
              type="text"
              value={localTitle}
              onChange={(e) => setLocalTitle(e.target.value)}
              placeholder="Under Maintenance"
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all font-sans text-base"
            />
            <p className="text-[11px] text-gray-400 mt-1.5">
              The primary heading displayed prominently on the maintenance screen.
            </p>
          </div>

          {/* Subtext / Message */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Detailed Message for Visitors
            </label>
            <textarea 
              value={localMessage}
              onChange={(e) => setLocalMessage(e.target.value)}
              rows={4}
              placeholder="We are currently curating our collections and enhancing our website to give you a more refined experience. We will be back online shortly!"
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all font-sans text-sm resize-none"
            />
            <p className="text-[11px] text-gray-400 mt-1.5">
              Explain why the site is temporarily down and reassure your clients.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Estimated Return Time */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Clock size={14} className="text-brand-dark" /> Estimated Return Time (Optional)
              </label>
              <input 
                type="text"
                value={localEstimatedTime}
                onChange={(e) => setLocalEstimatedTime(e.target.value)}
                placeholder="e.g. Today at 6:00 PM IST or In approx. 2 hours"
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-dark/20 focus:border-brand-dark transition-all font-sans text-sm"
              />
              <p className="text-[11px] text-gray-400 mt-1.5">
                Leave blank if you prefer not to display a specific estimated time.
              </p>
            </div>

            {/* Show WhatsApp Contact Button */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <MessageCircle size={14} className="text-brand-dark" /> WhatsApp Enquiry Button
              </label>
              <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-lg h-[54px]">
                <span className="text-xs font-medium text-gray-700">
                  Allow customers to reach out on WhatsApp
                </span>
                <input 
                  type="checkbox"
                  checked={localShowWhatsApp}
                  onChange={(e) => setLocalShowWhatsApp(e.target.checked)}
                  className="w-5 h-5 text-brand-dark rounded focus:ring-brand-dark border-gray-300 cursor-pointer"
                />
              </div>
              <p className="text-[11px] text-gray-400 mt-1.5">
                Uses the WhatsApp number configured in Contact Settings.
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              {feedbackMessage && (
                <span className={`text-xs font-bold uppercase tracking-wider ${
                  feedbackMessage.type === 'success' ? 'text-emerald-600' : 'text-red-500'
                } animate-fade-in`}>
                  {feedbackMessage.text}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button 
                type="submit"
                disabled={isSaving}
                className="w-full sm:w-auto bg-brand-dark text-white font-bold text-xs px-8 py-3.5 uppercase tracking-widest hover:bg-black transition-colors disabled:opacity-50 rounded-lg shadow-sm flex items-center justify-center gap-2"
              >
                <Save size={16} />
                {isSaving ? 'Saving Settings...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Helpful Information Box */}
      <div className="p-6 bg-blue-50/60 rounded-xl border border-blue-100 text-xs text-blue-900 space-y-2">
        <h5 className="font-bold uppercase tracking-wider flex items-center gap-2 text-blue-950">
          <Sparkles size={14} className="text-brand-gold" /> Important: Temporary & Disabled Link Behavior
        </h5>
        <ul className="list-disc list-inside space-y-1.5 text-blue-800/90 pl-1 leading-relaxed">
          <li>
            <strong>When Link is Disabled or Expired:</strong> Anyone who clicks this link (or opens their browser with an old link) will see the <strong>Under Maintenance screen</strong>, exactly like regular users.
          </li>
          <li>
            <strong>Instant Revoke:</strong> Clicking <em>"Disable VIP Link"</em> or <em>"New Key"</em> immediately cuts off access for all clients in real time.
          </li>
          <li>
            <strong>Temporary Expiry:</strong> When using the 1h, 4h, or 24h buttons, the link automatically shuts off once the timer expires.
          </li>
        </ul>
      </div>
    </div>
  );
};

export default ManageMaintenance;
