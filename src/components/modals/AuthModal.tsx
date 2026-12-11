import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useMarketplace } from '../../context/MarketplaceContext';
import {
  X,
  Store,
  User,
  Truck,
  Award,
  Upload,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  Copy,
  Check,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { NigerianState } from '../../types/marketplace';
import { NIGERIAN_STATES } from '../../data/mockData';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ModalTab = 'vendor_auth' | 'admin_auth' | 'register_vendor' | 'portals';

function generateSecurePassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%^&*-_';
  const all = upper + lower + digits + symbols;
  const randomBytes = new Uint32Array(length);
  window.crypto.getRandomValues(randomBytes);

  const chars = [
    upper[randomBytes[0] % upper.length],
    lower[randomBytes[1] % lower.length],
    digits[randomBytes[2] % digits.length],
    symbols[randomBytes[3] % symbols.length],
  ];
  for (let i = 4; i < length; i++) {
    chars.push(all[randomBytes[i] % all.length]);
  }
  // Fisher-Yates shuffle using Web Crypto
  const shuffleBytes = new Uint32Array(chars.length);
  window.crypto.getRandomValues(shuffleBytes);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = shuffleBytes[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    activeRole,
    setActiveRole,
    authModalRole,
    setIsAuthenticated,
    addVendor,
    setCurrentVendorId,
    portalSession,
    authStatus,
    refreshAuthStatus,
    loginPortal,
    setupPortal,
    registerVendorAccount,
    logoutPortal,
  } = useMarketplace();

  const [tab, setTab] = useState<ModalTab>('vendor_auth');

  // Shared login/setup form state
  const [loginEmail, setLoginEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [copiedCreds, setCopiedCreds] = useState(false);

  // Vendor Registration State
  const [businessName, setBusinessName] = useState('');
  const [cacNumber, setCacNumber] = useState('RC-20260901');
  const [vendorState, setVendorState] = useState<NigerianState>('Lagos');
  const [ownerName, setOwnerName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [uploadedCacDoc, setUploadedCacDoc] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [regError, setRegError] = useState('');
  const [vendorSuccess, setVendorSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setAuthError('');
    setRegError('');
    setCopiedCreds(false);
    setLoginPassword('');
    setShowPassword(false);
    setEmailTouched(false);
    void refreshAuthStatus();

    if (authModalRole === 'admin') {
      setTab('admin_auth');
    } else if (authModalRole === 'vendor') {
      setTab('vendor_auth');
    } else {
      setTab('portals');
      setLoginEmail('');
    }
  }, [isOpen, authModalRole]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const currentPortalRole: 'admin' | 'vendor' =
    tab === 'admin_auth' ? 'admin' : 'vendor';
  const isCurrentRoleConfigured =
    currentPortalRole === 'admin'
      ? authStatus.adminConfigured
      : authStatus.vendorConfigured;
  const isCurrentRoleViaEnv =
    currentPortalRole === 'admin'
      ? Boolean(authStatus.adminViaEnv)
      : Boolean(authStatus.vendorViaEnv);
  const hasCustomEnvEmail =
    currentPortalRole === 'admin'
      ? Boolean(authStatus.adminCustomEmail)
      : Boolean(authStatus.vendorCustomEmail);

  useEffect(() => {
    if (!isOpen || (tab !== 'admin_auth' && tab !== 'vendor_auth')) return;
    if (authStatus.loading || emailTouched) return;
    if (isCurrentRoleViaEnv && hasCustomEnvEmail) {
      setLoginEmail('');
    } else {
      setLoginEmail(
        tab === 'admin_auth' ? 'admin@hfbg.ng' : 'vendor@hfbg.ng'
      );
    }
  }, [
    isOpen,
    tab,
    authStatus.loading,
    isCurrentRoleViaEnv,
    hasCustomEnvEmail,
    emailTouched,
  ]);

  const handleTabChange = (nextTab: ModalTab) => {
    setTab(nextTab);
    setAuthError('');
    setRegError('');
    setLoginPassword('');
    setShowPassword(false);
    setCopiedCreds(false);
    setEmailTouched(false);
    if (nextTab === 'admin_auth' || nextTab === 'vendor_auth') {
      void refreshAuthStatus();
    }
  };

  const handleGenerateCredentials = () => {
    const generated = generateSecurePassword(14);
    setLoginPassword(generated);
    setShowPassword(true);
    setCopiedCreds(false);
    if (!loginEmail.trim()) {
      setLoginEmail(
        currentPortalRole === 'admin' ? 'admin@hfbg.ng' : 'vendor@hfbg.ng'
      );
    }
  };

  const handleCopyCredentials = async () => {
    const text = `HFBG ${
      currentPortalRole === 'admin' ? 'Admin' : 'Vendor HQ'
    } Login\nEmail: ${loginEmail.trim()}\nPassword: ${loginPassword}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCreds(true);
      setTimeout(() => setCopiedCreds(false), 2500);
    } catch {
      // Clipboard may be restricted in some contexts; password remains visible in the field
    }
  };

  const handlePortalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!loginEmail.trim() || !loginPassword) {
      setAuthError('Please enter both email and password.');
      return;
    }

    setIsAuthBusy(true);
    const result = isCurrentRoleConfigured
      ? await loginPortal(currentPortalRole, loginEmail, loginPassword)
      : await setupPortal(
          currentPortalRole,
          loginEmail,
          loginPassword,
          currentPortalRole === 'admin'
            ? 'HFBG HQ Admin'
            : 'Lagos Luxury Woodworks'
        );
    setIsAuthBusy(false);

    if (!result.ok) {
      setAuthError(result.error || 'Authentication failed.');
      return;
    }

    setLoginPassword('');
    onClose();
  };

  const handlePublicRoleSwitch = (role: 'customer' | 'delivery') => {
    setActiveRole(role);
    setIsAuthenticated(true);
    onClose();
  };

  const handleVendorRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    if (!businessName.trim() || !regEmail.trim() || regPassword.length < 8) {
      setRegError(
        'Please complete all required fields and enter a password of at least 8 characters.'
      );
      return;
    }
    setIsSubmitting(true);

    const newVendorId = `v-${Date.now()}`;
    const regResult = await registerVendorAccount({
      businessName: businessName.trim(),
      email: regEmail.trim(),
      password: regPassword,
      vendorId: newVendorId,
    });

    if (!regResult.ok) {
      setRegError(regResult.error || 'Unable to register workshop account.');
      setIsSubmitting(false);
      return;
    }

    const createdVendor = addVendor({
      id: newVendorId,
      businessName: businessName.trim(),
      storeName: businessName.trim(),
      ownerName: ownerName.trim() || 'Workshop Director',
      cacNumber: cacNumber.trim() || 'RC-908001',
      email: regEmail.trim(),
      phone: '09036391350',
      state: vendorState,
      city: String(vendorState),
      address: '14 Admiralty Way',
      cacVerified: true,
      isCacVerified: true,
      isVerified: true,
      cacCertificateUrl: 'https://example.com/cac.pdf',
      rating: 5.0,
      reviewCount: 0,
      totalSalesNaira: 0,
      escrowBalanceNaira: 0,
      commissionRate: 8,
      subscriptionPlanId: 'silver',
      subscriptionTier: 'silver',
      createdAt: new Date().toISOString().split('T')[0],
    });

    if (createdVendor?.id) {
      setCurrentVendorId(createdVendor.id);
    }
    setVendorSuccess(true);
    setIsSubmitting(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 overflow-y-auto"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="HFBG Portal Sign In and Registration"
            key="auth-modal-panel"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FDFCFB] w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-[#EAE8E4] shadow-2xl overflow-hidden sm:my-8 max-h-[94vh] sm:max-h-[90vh] flex flex-col"
          >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-[#EAE8E4] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="w-4 h-4 text-amber-700 shrink-0" />
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2926] truncate">
              {tab === 'admin_auth' && 'HFBG Admin Portal Sign In'}
              {tab === 'vendor_auth' && 'HFBG Vendor HQ Sign In'}
              {tab === 'register_vendor' && 'Vendor CAC Verification & Onboarding'}
              {tab === 'portals' && 'HFBG Storefront & Portal Access'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-11 h-11 rounded-full hover:bg-stone-100 text-stone-600 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#EAE8E4] bg-[#F0EEEB] overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => handleTabChange('vendor_auth')}
            className={`flex-1 min-w-[115px] min-h-[44px] py-2.5 px-3 text-xs font-bold text-center whitespace-nowrap transition-all cursor-pointer ${
              tab === 'vendor_auth'
                ? 'bg-white text-[#2D2926] border-b-2 border-[#C4A484]'
                : 'text-[#666] hover:text-[#2D2926]'
            }`}
          >
            Vendor HQ Login
          </button>
          <button
            onClick={() => handleTabChange('admin_auth')}
            className={`flex-1 min-w-[105px] min-h-[44px] py-2.5 px-3 text-xs font-bold text-center whitespace-nowrap transition-all cursor-pointer ${
              tab === 'admin_auth'
                ? 'bg-white text-[#2D2926] border-b-2 border-[#C4A484]'
                : 'text-[#666] hover:text-[#2D2926]'
            }`}
          >
            Admin Login
          </button>
          <button
            onClick={() => handleTabChange('register_vendor')}
            className={`flex-1 min-w-[130px] min-h-[44px] py-2.5 px-3 text-xs font-bold text-center whitespace-nowrap transition-all cursor-pointer ${
              tab === 'register_vendor'
                ? 'bg-white text-[#2D2926] border-b-2 border-[#C4A484]'
                : 'text-[#666] hover:text-[#2D2926]'
            }`}
          >
            Register Workshop
          </button>
          <button
            onClick={() => handleTabChange('portals')}
            className={`flex-1 min-w-[115px] min-h-[44px] py-2.5 px-3 text-xs font-bold text-center whitespace-nowrap transition-all cursor-pointer ${
              tab === 'portals'
                ? 'bg-white text-[#2D2926] border-b-2 border-[#C4A484]'
                : 'text-[#666] hover:text-[#2D2926]'
            }`}
          >
            Public Portals
          </button>
        </div>

        {/* TAB: RESTRICTED PORTAL AUTH (ADMIN OR VENDOR HQ) */}
        {(tab === 'vendor_auth' || tab === 'admin_auth') && (
          <div className="overflow-y-auto flex-1 p-4 sm:p-8 space-y-5">
            {portalSession?.role === currentPortalRole ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-lg text-[#2D2926]">
                    Signed In as {portalSession.displayName}
                  </h4>
                  <p className="text-xs text-[#666] mt-1">
                    Authenticated email: <strong>{portalSession.email}</strong>
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                  <button
                    onClick={() => {
                      setActiveRole(currentPortalRole);
                      onClose();
                    }}
                    className="px-6 min-h-[44px] rounded-xl bg-[#2D2926] text-white text-xs font-bold cursor-pointer"
                  >
                    Open {currentPortalRole === 'admin' ? 'Admin Room' : 'Vendor HQ'}
                  </button>
                  <button
                    onClick={() => {
                      logoutPortal();
                      onClose();
                    }}
                    className="px-6 min-h-[44px] rounded-xl bg-white border border-stone-300 text-stone-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                  <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-950">
                    <p className="font-bold">
                      {isCurrentRoleConfigured
                        ? `Restricted ${
                            currentPortalRole === 'admin' ? 'Admin' : 'Vendor HQ'
                          } Access`
                        : `First-Run ${
                            currentPortalRole === 'admin' ? 'Admin' : 'Vendor HQ'
                          } Credential Setup`}
                    </p>
                    <p className="text-amber-900 mt-0.5 leading-relaxed">
                      {isCurrentRoleConfigured
                        ? isCurrentRoleViaEnv
                          ? hasCustomEnvEmail
                            ? `Credentials are active via environment secrets. Enter the exact ${
                                currentPortalRole === 'admin'
                                  ? 'ADMIN_LOGIN_EMAIL'
                                  : 'VENDOR_LOGIN_EMAIL'
                              } and passcode configured in your Secrets.`
                            : `Credentials are active via environment secrets. No custom email secret is set — sign in with ${
                                currentPortalRole === 'admin'
                                  ? 'admin@hfbg.ng'
                                  : 'vendor@hfbg.ng'
                              } and your configured passcode.`
                          : 'Customers cannot access this portal. Enter your authorized email and password to continue.'
                        : 'Set up your private login details below (or generate a strong password and copy it) to lock this portal from public customer access.'}
                    </p>
                  </div>
                </div>

                {authError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
                    {authError}
                  </div>
                )}

                <form onSubmit={handlePortalSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#2D2926] mb-1">
                      {currentPortalRole === 'admin'
                        ? 'Admin Login Email *'
                        : 'Vendor HQ Login Email *'}
                    </label>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => {
                        setEmailTouched(true);
                        setLoginEmail(e.target.value);
                      }}
                      placeholder={
                        isCurrentRoleViaEnv && hasCustomEnvEmail
                          ? currentPortalRole === 'admin'
                            ? 'Enter your ADMIN_LOGIN_EMAIL secret'
                            : 'Enter your VENDOR_LOGIN_EMAIL secret'
                          : currentPortalRole === 'admin'
                          ? 'admin@hfbg.ng'
                          : 'vendor@hfbg.ng'
                      }
                      className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <label className="block text-xs font-bold text-[#2D2926]">
                        {isCurrentRoleConfigured ? 'Password *' : 'Create Strong Password (min 8 chars) *'}
                      </label>
                      {!isCurrentRoleConfigured && (
                        <button
                          type="button"
                          onClick={handleGenerateCredentials}
                          className="text-xs font-bold text-[#9A7A58] hover:text-[#2D2926] inline-flex items-center gap-1 py-1 cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Generate Strong Password</span>
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={isCurrentRoleConfigured ? 1 : 8}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder={
                          isCurrentRoleConfigured
                            ? 'Enter your portal password'
                            : 'Enter or generate a strong password'
                        }
                        className="w-full pl-4 pr-12 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-stone-500 hover:text-stone-800 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {!isCurrentRoleConfigured && loginPassword && (
                    <div className="bg-[#F0EEEB] rounded-xl p-3.5 border border-[#EAE8E4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-[#2D2926]">
                        <p className="font-bold">Save your generated login details</p>
                        <p className="text-[11px] text-[#666]">
                          You will need this email and password for future sign-ins.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyCredentials}
                        className="px-3.5 min-h-[40px] rounded-lg bg-white border border-stone-300 text-xs font-bold text-[#2D2926] flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        {copiedCreds ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Details</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isAuthBusy || authStatus.loading}
                    className="w-full bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[48px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Lock className="w-4 h-4 text-[#C4A484]" />
                    <span>
                      {authStatus.loading
                        ? 'Checking Portal Status...'
                        : isAuthBusy
                        ? 'Verifying Credentials...'
                        : isCurrentRoleConfigured
                        ? `Sign In to ${
                            currentPortalRole === 'admin' ? 'Admin Portal' : 'Vendor HQ'
                          }`
                        : `Claim Credentials & Enter ${
                            currentPortalRole === 'admin' ? 'Admin Portal' : 'Vendor HQ'
                          }`}
                    </span>
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {/* TAB: PUBLIC PORTALS (CUSTOMER / LOGISTICS) */}
        {tab === 'portals' && (
          <div className="overflow-y-auto flex-1 p-4 sm:p-8 space-y-5">
            <div>
              <h4 className="font-serif font-bold text-base text-[#2D2926]">
                Public Marketplace &amp; Logistics Views
              </h4>
              <p className="text-xs text-[#666] mt-1">
                Customers can shop freely or inspect delivery tracking. Vendor HQ and Admin require authenticated sign-in.
              </p>
            </div>

            {portalSession && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-emerald-950">
                  <span className="font-bold">Active Session:</span>{' '}
                  {portalSession.displayName} ({portalSession.role.toUpperCase()})
                </div>
                <button
                  onClick={() => {
                    logoutPortal();
                    onClose();
                  }}
                  className="px-4 min-h-[40px] rounded-xl bg-white border border-emerald-300 text-emerald-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out to Storefront</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <button
                onClick={() => handlePublicRoleSwitch('customer')}
                className={`p-4 sm:p-5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  activeRole === 'customer'
                    ? 'border-[#C4A484] bg-white shadow-md'
                    : 'border-[#EAE8E4] bg-[#F0EEEB] hover:bg-white'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-stone-900 text-[#C4A484] flex items-center justify-center mb-3">
                  <User className="w-5 h-5" />
                </div>
                <h5 className="font-serif font-bold text-sm text-[#2D2926]">
                  Customer Showroom
                </h5>
                <p className="text-xs text-[#666] mt-1">
                  Browse furniture, order with CBN Escrow, and track deliveries.
                </p>
              </button>

              <button
                onClick={() => handlePublicRoleSwitch('delivery')}
                className={`p-4 sm:p-5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  activeRole === 'delivery'
                    ? 'border-[#C4A484] bg-white shadow-md'
                    : 'border-[#EAE8E4] bg-[#F0EEEB] hover:bg-white'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-blue-900 text-white flex items-center justify-center mb-3">
                  <Truck className="w-5 h-5" />
                </div>
                <h5 className="font-serif font-bold text-sm text-[#2D2926]">
                  Logistics &amp; Waybill Tracker
                </h5>
                <p className="text-xs text-[#666] mt-1">
                  Track Nigerian state interstate routes and confirm delivery milestones.
                </p>
              </button>

              <button
                onClick={() => handleTabChange('vendor_auth')}
                className="p-4 sm:p-5 rounded-2xl border-2 border-[#EAE8E4] bg-[#F0EEEB] hover:bg-white text-left transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#C4A484] text-white flex items-center justify-center">
                    <Store className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    <Lock className="w-3 h-3" /> Login Required
                  </span>
                </div>
                <h5 className="font-serif font-bold text-sm text-[#2D2926]">
                  Vendor HQ Portal
                </h5>
                <p className="text-xs text-[#666] mt-1">
                  Sign in with your Vendor HQ credentials to manage listings and payouts.
                </p>
              </button>

              <button
                onClick={() => handleTabChange('admin_auth')}
                className="p-4 sm:p-5 rounded-2xl border-2 border-[#EAE8E4] bg-[#F0EEEB] hover:bg-white text-left transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-900 text-white flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-purple-800 bg-purple-100 px-2 py-0.5 rounded-full">
                    <Lock className="w-3 h-3" /> Restricted
                  </span>
                </div>
                <h5 className="font-serif font-bold text-sm text-[#2D2926]">
                  Platform Admin Room
                </h5>
                <p className="text-xs text-[#666] mt-1">
                  Admin login required for CAC approvals and commission oversight.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* TAB: VENDOR CAC REGISTRATION */}
        {tab === 'register_vendor' && (
          <div className="overflow-y-auto flex-1 p-4 sm:p-8">
            {vendorSuccess ? (
              <div className="text-center py-8 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h4 className="text-2xl font-serif font-bold text-[#2D2926]">
                  Workshop Successfully Onboarded!
                </h4>
                <p className="text-xs text-[#666] max-w-md mx-auto">
                  Your CAC document ({cacNumber}) and Vendor HQ login ({regEmail}) have been saved securely. You can now manage your furniture products on HFBG.
                </p>
                <button
                  onClick={() => {
                    setActiveRole('vendor');
                    onClose();
                  }}
                  className="px-6 min-h-[44px] rounded-2xl bg-[#2D2926] text-white text-xs font-bold shadow-md hover:bg-[#1A1A1A] cursor-pointer"
                >
                  Enter Your Vendor Workshop Dashboard →
                </button>
              </div>
            ) : (
              <form onSubmit={handleVendorRegister} className="space-y-4">
                <div>
                  <h4 className="font-serif font-bold text-base text-[#2D2926]">
                    Register Your Furniture Workshop
                  </h4>
                  <p className="text-xs text-[#666]">
                    Create your CAC-verified workshop profile and private Vendor HQ login password.
                  </p>
                </div>

                {regError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold">
                    {regError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#2D2926] mb-1">
                      Business Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Lekki Luxury Woodcrafts"
                      className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#2D2926] mb-1">
                      CAC Registration Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={cacNumber}
                      onChange={(e) => setCacNumber(e.target.value)}
                      placeholder="e.g. RC-20260901"
                      className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#2D2926] mb-1">
                      Owner / Managing Director Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="e.g. Chief Emeka Okafor"
                      className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#2D2926] mb-1">
                      Business Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="info@woodcrafts.ng"
                      className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#2D2926]">
                      Create Vendor HQ Password (min 8 chars) *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setRegPassword(generateSecurePassword(14));
                        setShowRegPassword(true);
                      }}
                      className="text-xs font-bold text-[#9A7A58] hover:text-[#2D2926] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Generate Strong Password</span>
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create a secure Vendor HQ password"
                      className="w-full pl-4 pr-12 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-stone-500 cursor-pointer"
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                    >
                      {showRegPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Workshop Nigerian State *
                  </label>
                  <select
                    value={vendorState}
                    onChange={(e) => setVendorState(e.target.value as NigerianState)}
                    className="w-full px-4 min-h-[44px] rounded-xl bg-white border border-[#EAE8E4] text-base sm:text-xs font-bold text-[#2D2926]"
                  >
                    {NIGERIAN_STATES.map((state) => (
                      <option key={state} value={state}>
                        {state} State
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#2D2926] mb-1">
                    Upload CAC Certificate / Workshop Photo
                  </label>
                  <button
                    type="button"
                    onClick={() => setUploadedCacDoc(true)}
                    className={`w-full border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-colors ${
                      uploadedCacDoc
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : 'border-[#EAE8E4] hover:border-[#C4A484] bg-[#F0EEEB]'
                    }`}
                  >
                    <Upload className="w-6 h-6 mx-auto mb-2 text-[#9A7A58]" />
                    <p className="text-xs font-bold">
                      {uploadedCacDoc
                        ? 'CAC_Certificate_2026.pdf Uploaded & Verified!'
                        : 'Tap to upload CAC Certificate'}
                    </p>
                    <p className="text-[11px] text-[#666] mt-1">
                      Supports PDF, JPG, PNG (Max 10MB)
                    </p>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#2D2926] hover:bg-[#1A1A1A] text-white min-h-[48px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Verifying CAC &amp; Creating Vendor Login...</span>
                  ) : (
                    <>
                      <Award className="w-4 h-4 text-[#C4A484] shrink-0" />
                      <span>Submit Vendor Registration &amp; Start Selling</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
