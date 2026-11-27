import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, Globe, LogOut, Settings, Shield } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../services/apiClient';

export const SettingsPage: React.FC = () => {
  const { user, refreshUser, logout } = useAuth();
  const { lang, setLang } = useLanguage();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [province, setProvince] = useState(user?.province || 'Punjab');
  const [district, setDistrict] = useState(user?.district || 'Lahore');
  const [cityVillage, setCityVillage] = useState(user?.cityVillage || '');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'ur'>(user?.preferredLanguage || lang);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone);
      setProvince(user.province);
      setDistrict(user.district);
      setCityVillage(user.cityVillage);
      setPreferredLanguage(user.preferredLanguage);
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: () =>
      apiRequest<{ user: any }>('/api/auth/account', {
        method: 'PUT',
        body: JSON.stringify({
          fullName,
          phone,
          province,
          district,
          cityVillage,
          preferredLanguage,
        }),
      }),
    onSuccess: async () => {
      setLang(preferredLanguage);
      await refreshUser();
      setErrorMsg(null);
      setSavedMsg('Account settings saved.');
    },
    onError: (err) => {
      setSavedMsg(null);
      setErrorMsg((err as Error).message);
    },
  });

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="border-b border-[#24152F]/10 pb-5">
        <span className="text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
          ACCOUNT PREFERENCES
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#24152F] flex items-center gap-2 mt-1">
          <Settings className="w-6 h-6 text-[#FF705E]" />
          Settings
        </h1>
        <p className="text-xs text-[#5A5363] mt-1">
          Update your contact information, default location, and bilingual interface preference.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateMutation.mutate();
          }}
          className="lg:col-span-2 rounded-3xl border border-[#24152F]/10 bg-white p-6 sm:p-8 space-y-4 shadow-sm"
        >
          <h2 className="font-display text-lg font-bold text-[#24152F]">Account Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Full Name</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Phone Number</label>
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Province</label>
              <input required value={province} onChange={(e) => setProvince(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">District</label>
              <input required value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#211D27] mb-1">City / Town / Area</label>
              <input required value={cityVillage} onChange={(e) => setCityVillage(e.target.value)} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#211D27] mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#352044]" /> Preferred Language
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'ur')}
                className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              >
                <option value="en">English</option>
                <option value="ur">اردو (Urdu — RTL)</option>
              </select>
            </div>
          </div>

          {savedMsg && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#24152F]">
              <CheckCircle2 className="w-4 h-4 text-[#A9DCC9]" /> {savedMsg}
            </div>
          )}
          {errorMsg && <p className="text-xs text-[#FF705E] font-medium">{errorMsg}</p>}

          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="rounded-xl bg-[#24152F] px-6 py-3 text-xs font-bold text-white hover:bg-[#352044] min-h-[44px]"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Account Preferences'}
          </button>
        </form>

        <div className="space-y-4">
          <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#24152F]">
              <Shield className="w-4 h-4 text-[#FF705E]" />
              <h2 className="font-display text-base font-bold">Privacy & Security</h2>
            </div>
            <p className="text-xs text-[#5A5363] leading-relaxed">
              Manage public locality and direct phone visibility from your Skill Profile tab, or review platform safety standards.
            </p>
            <div className="space-y-1.5 text-xs pt-1">
              {user?.role === 'WORKER' && (
                <Link to="/dashboard/profile" className="block font-bold text-[#FF705E] hover:underline">
                  Manage Profile Privacy →
                </Link>
              )}
              <Link to="/legal/privacy" className="block font-semibold text-[#24152F] hover:underline">
                Privacy Policy →
              </Link>
              <Link to="/legal/safety" className="block font-semibold text-[#24152F] hover:underline">
                Safety Guidelines →
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-[#24152F]/10 bg-white p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#24152F]">Session</h2>
            <p className="text-xs text-[#5A5363]">Signed in as {user?.email} ({user?.role})</p>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#FF705E] py-2.5 text-xs font-bold text-[#FF705E] hover:bg-[#FF705E]/10"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
