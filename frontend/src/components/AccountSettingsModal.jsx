import { useState, useRef, useEffect } from 'react';
import { X, KeyRound, Check, Camera, Trash2, User, Settings, Coffee } from 'lucide-react';
import { supabase } from '../services/supabase';

// Client-side helper to resize avatar to a crisp 160x160 JPEG (< 15KB)
function resizeImageToBlob(file, maxSize = 160) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const canvas = document.createElement('canvas');
      canvas.width = maxSize;
      canvas.height = maxSize;
      const ctx = canvas.getContext('2d');

      // Center-crop square
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, maxSize, maxSize);

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to compress avatar.'));
        },
        'image/jpeg',
        0.82
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Invalid image file.'));
    };
    img.src = objectUrl;
  });
}

export default function AccountSettingsModal({ open, initialTab, user, onClose, onProfileUpdated }) {
  const [activeTab, setActiveTab] = useState(initialTab || 'profile');
  const [explorerName, setExplorerName] = useState(user?.user_metadata?.explorer_name || '');
  const [bio, setBio] = useState(user?.user_metadata?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarRemoved, setAvatarRemoved] = useState(false);
  const fileInputRef = useRef(null);

  // Change password states
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Socials states
  const [connectedSocials, setConnectedSocials] = useState(
    user?.user_metadata?.connected_socials || {
      instagram: '',
      tiktok: '',
      threads: '',
    }
  );

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab || 'profile');
      setExplorerName(user?.user_metadata?.explorer_name || '');
      setBio(user?.user_metadata?.bio || '');
      setAvatarUrl(user?.user_metadata?.avatar_url || '');
      setAvatarFile(null);
      setAvatarRemoved(false);
      setConnectedSocials(
        user?.user_metadata?.connected_socials || {
          instagram: '',
          tiktok: '',
          threads: '',
        }
      );
      setErrorMessage('');
      setStatusMessage('');
    }
  }, [open, initialTab, user]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage('');
    setAvatarFile(file);
    setAvatarRemoved(false);
    setAvatarUrl(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarUrl('');
    setAvatarRemoved(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      let finalAvatarUrl = avatarRemoved ? '' : user?.user_metadata?.avatar_url || '';

      if (avatarFile && user?.id) {
        const compressedBlob = await resizeImageToBlob(avatarFile, 160);
        const filePath = `${user.id}/avatar.jpg`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, compressedBlob, {
            contentType: 'image/jpeg',
            upsert: true,
          });

        if (uploadError) {
          throw new Error(
            'Could not upload avatar. Ensure a public "avatars" bucket exists in Supabase Storage.'
          );
        }

        const { data: publicUrlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);

        finalAvatarUrl = `${publicUrlData.publicUrl}?t=${Date.now()}`;
      }

      const { error } = await supabase.auth.updateUser({
        data: {
          explorer_name: explorerName.trim(),
          bio: bio.trim(),
          avatar_url: finalAvatarUrl,
        },
      });

      if (error) throw error;
      onProfileUpdated(explorerName.trim());
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (!newPassword || newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('New passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setStatusMessage('Password updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update password.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSocials = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const { error } = await supabase.auth.updateUser({
        data: { connected_socials: connectedSocials },
      });
      if (error) throw error;
      setStatusMessage('Social accounts saved!');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save socials.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Account Settings"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3e2723]/65 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-3xl border-4 border-[#3e2723] bg-[#fdfbf7] text-[#3e2723] shadow-2xl"
      >
        {/* Top Bar + Striped Awning Strip (Matches App.jsx Auth Modal) */}
        <div className="bg-[#3e2723] text-[#fdfbf7]">
          <div className="flex items-center justify-between px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#f9e1e6]/60 bg-[#5d4037] text-[#f9e1e6]">
                <Coffee className="h-3.5 w-3.5" />
              </span>
              <span className="font-display text-sm font-bold uppercase tracking-widest">
                CAFESTAMP
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close account settings"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#fdfbf7]/30 text-[#fdfbf7] transition-colors hover:border-[#f9e1e6] hover:text-[#f9e1e6]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div
            className="h-3 w-full"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #3e2723 0px, #3e2723 16px, #f7dce1 16px, #f7dce1 32px)',
            }}
          />
        </div>

        {/* Blush-to-Cream Body */}
        <div className="max-h-[82vh] overflow-y-auto bg-gradient-to-b from-[#f9e1e6] via-[#fdfbf7] to-[#fdfbf7] px-6 pb-6 pt-5 font-type">
          {/* Emblem Header */}
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#3e2723] bg-white/90 text-[#3e2723] shadow-xs">
              <Settings className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-[10px] uppercase tracking-[0.2em] text-[#6d4c41]">
              OFFICIAL TRAVEL LOG
            </p>
            <h2 className="font-display text-2xl font-bold text-[#3e2723] sm:text-3xl">
              Account Settings
            </h2>
            <p className="mt-1 text-xs text-[#5d4037]">
              Manage your explorer credentials, profile, and socials
            </p>
          </div>

          {/* Pill Tab Switcher */}
          <div className="mx-auto mt-4 grid max-w-[300px] grid-cols-3 rounded-full border-2 border-[#3e2723] bg-white p-0.5 text-xs">
            {[
              { id: 'profile', label: 'Profile' },
              { id: 'account', label: 'Security' },
              { id: 'socials', label: 'Socials' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setErrorMessage('');
                  setStatusMessage('');
                }}
                className={`rounded-full py-1 font-bold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#3e2723] text-[#fdfbf7]'
                    : 'text-[#5d4037] hover:text-[#3e2723]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[#3e2723] bg-[#f9e1e6] p-3 text-xs text-[#3e2723]"
            >
              {errorMessage}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mt-4 flex items-center gap-1.5 rounded-xl border border-[#688e68] bg-[#e8efe8] p-3 text-xs text-[#3e2723]"
            >
              <Check className="h-4 w-4 shrink-0 text-[#4c704c]" />
              <span>{statusMessage}</span>
            </div>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5 text-xs sm:text-sm">
              <div className="flex items-center gap-3.5 rounded-xl border-2 border-[#3e2723]/30 bg-white/90 p-3">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#3e2723] bg-[#f9e1e6]/70 text-[#3e2723]">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar preview" className="h-full w-full object-cover" />
                  ) : (
                    <User className="h-7 w-7" strokeWidth={1.4} />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-bold text-[#3e2723]">Passport Photo</p>
                  <div className="flex flex-wrap gap-1.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-full border border-[#3e2723] bg-[#f9e1e6] px-2.5 py-1 text-[11px] font-bold text-[#3e2723] transition-colors hover:bg-[#f7dce1]"
                    >
                      <Camera className="h-3 w-3" />
                      {avatarUrl ? 'Change' : 'Upload'}
                    </button>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="inline-flex items-center gap-1 rounded-full border border-[#3e2723]/35 bg-white px-2.5 py-1 text-[11px] text-[#5d4037] transition-colors hover:border-[#3e2723] hover:text-[#3e2723]"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="settings-explorer-name" className="block text-xs font-bold text-[#3e2723]">
                  Explorer Name
                </label>
                <div className="relative mt-1">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6d4c41]" />
                  <input
                    id="settings-explorer-name"
                    type="text"
                    maxLength={28}
                    value={explorerName}
                    onChange={(e) => setExplorerName(e.target.value)}
                    placeholder="e.g., Ishi"
                    className="w-full rounded-xl border-2 border-[#3e2723]/35 bg-white py-2 pl-9 pr-3 text-xs text-[#3e2723] focus:border-[#3e2723] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="settings-explorer-bio" className="block text-xs font-bold text-[#3e2723]">
                  Bio
                </label>
                <textarea
                  id="settings-explorer-bio"
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us a bit about your coffee journey..."
                  className="mt-1 w-full resize-none rounded-xl border-2 border-[#3e2723]/35 bg-white px-3 py-2 text-xs text-[#3e2723] focus:border-[#3e2723] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="border-t border-dashed border-[#6d4c41]/35 pt-3.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center rounded-full border-2 border-[#3e2723] bg-[#3e2723] py-2.5 text-xs font-bold text-[#fdfbf7] shadow-md transition-colors hover:bg-[#5d4037] disabled:opacity-50 sm:text-sm"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'account' && (
            <form onSubmit={handleUpdatePassword} className="mt-4 space-y-3.5 text-xs sm:text-sm">
              <div>
                <label htmlFor="settings-account-email" className="block text-xs font-bold text-[#3e2723]">
                  Email Address
                </label>
                <input
                  id="settings-account-email"
                  type="text"
                  disabled
                  value={user?.email || ''}
                  className="mt-1 w-full cursor-not-allowed rounded-xl border-2 border-[#3e2723]/25 bg-white/75 px-3 py-2 text-xs text-[#6d4c41] sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="settings-new-password" className="block text-xs font-bold text-[#3e2723]">
                  New Password
                </label>
                <div className="relative mt-1">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6d4c41]" />
                  <input
                    id="settings-new-password"
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#3e2723]/35 bg-white py-2 pl-9 pr-3 text-xs text-[#3e2723] focus:border-[#3e2723] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="settings-confirm-password" className="block text-xs font-bold text-[#3e2723]">
                  Confirm New Password
                </label>
                <div className="relative mt-1">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6d4c41]" />
                  <input
                    id="settings-confirm-password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-xl border-2 border-[#3e2723]/35 bg-white py-2 pl-9 pr-3 text-xs text-[#3e2723] focus:border-[#3e2723] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div className="border-t border-dashed border-[#6d4c41]/35 pt-3.5">
                <button
                  type="submit"
                  disabled={saving || !newPassword}
                  className="flex w-full items-center justify-center rounded-full border-2 border-[#3e2723] bg-[#3e2723] py-2.5 text-xs font-bold text-[#fdfbf7] shadow-md transition-colors hover:bg-[#5d4037] disabled:opacity-50 sm:text-sm"
                >
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'socials' && (
            <form onSubmit={handleSaveSocials} className="mt-4 space-y-3.5 text-xs sm:text-sm">
              <div>
                <label htmlFor="settings-ig-handle" className="block text-xs font-bold text-[#3e2723]">
                  Instagram Handle / Link
                </label>
                <input
                  id="settings-ig-handle"
                  type="text"
                  placeholder="@yourusername"
                  value={connectedSocials.instagram}
                  onChange={(e) =>
                    setConnectedSocials({ ...connectedSocials, instagram: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border-2 border-[#3e2723]/35 bg-white px-3 py-2 text-xs text-[#3e2723] focus:border-[#3e2723] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="settings-tt-handle" className="block text-xs font-bold text-[#3e2723]">
                  TikTok Handle
                </label>
                <input
                  id="settings-tt-handle"
                  type="text"
                  placeholder="@yourusername"
                  value={connectedSocials.tiktok}
                  onChange={(e) =>
                    setConnectedSocials({ ...connectedSocials, tiktok: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border-2 border-[#3e2723]/35 bg-white px-3 py-2 text-xs text-[#3e2723] focus:border-[#3e2723] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="settings-th-handle" className="block text-xs font-bold text-[#3e2723]">
                  Threads Handle
                </label>
                <input
                  id="settings-th-handle"
                  type="text"
                  placeholder="@yourusername"
                  value={connectedSocials.threads}
                  onChange={(e) =>
                    setConnectedSocials({ ...connectedSocials, threads: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border-2 border-[#3e2723]/35 bg-white px-3 py-2 text-xs text-[#3e2723] focus:border-[#3e2723] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="border-t border-dashed border-[#6d4c41]/35 pt-3.5">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center rounded-full border-2 border-[#3e2723] bg-[#3e2723] py-2.5 text-xs font-bold text-[#fdfbf7] shadow-md transition-colors hover:bg-[#5d4037] disabled:opacity-50 sm:text-sm"
                >
                  {saving ? 'Saving...' : 'Save Socials'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}