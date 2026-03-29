import React, { useState, useRef, useCallback, useEffect } from 'react';
import { User, Ticket, FileText, Store, Megaphone, Brush, HeartHandshake, CreditCard, Camera, X, Upload, Plus, ChevronLeft } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { ViewState } from '../types';
import { Translations } from '../i18n';
import { userApi, ticketApi, badgeApi, idCardApi, proxyAvatarUrl, type WalletTicket, type Badge, type V0IdCard, type OAuthAccount } from '../services/api';

/* ========== Standalone Toast (no provider needed) ========== */
type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading';
interface ToastItem { id: string; type: ToastType; title: string; message?: string }

function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const show = useCallback((type: ToastType, title: string, message?: string) => {
    const id = Date.now().toString() + Math.random();
    setToasts(prev => [...prev, { id, type, title, message }]);
    if (type !== 'loading') {
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
    }
    return id;
  }, []);
  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);
  const success = useCallback((title: string, msg?: string) => show('success', title, msg), [show]);
  const error = useCallback((title: string, msg?: string) => show('error', title, msg), [show]);
  const loading = useCallback((title: string, msg?: string) => show('loading', title, msg), [show]);
  return { toasts, show, dismiss, success, error, loading };
}

function ToastEl({ toasts }: { toasts: ToastItem[] }) {
  if (!toasts.length) return null;
  const bgMap: Record<ToastType, string> = {
    success: '#ecfdf5', error: '#fef2f2', warning: '#fff7ed', info: '#eff6ff', loading: '#f5f3ff',
  };
  const colorMap: Record<ToastType, string> = {
    success: '#059669', error: '#dc2626', warning: '#ea580c', info: '#2563eb', loading: '#7c3aed',
  };
  return (
    <div style={{ position: 'fixed', top: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          padding: '14px 32px', borderRadius: 12, backgroundColor: colorMap[t.type],
          color: '#fff', boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
          minWidth: 200, textAlign: 'center', animation: 'fadeIn 0.2s ease',
        }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            {t.type === 'loading' && '⏳ '}{t.title}
          </div>
          {t.message && <div style={{ fontSize: 13, color: '#ffffffcc', marginTop: 4 }}>{t.message}</div>}
        </div>
      ))}
    </div>
  );
}

/** Crop a region from an image and return a Blob */
async function getCroppedBlob(
  imageSrc: string,
  crop: { x: number; y: number; width: number; height: number },
): Promise<Blob> {
  const image = new Image();
  image.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = reject;
    image.src = imageSrc;
  });
  const canvas = document.createElement('canvas');
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Canvas toBlob failed'))), 'image/png');
  });
}

interface ProfileViewProps {
  t: Translations;
  user: { uid: string; name: string; race: string; bio: string; qq: string; email: string; avatar?: string };
  setUser: (user: { name: string; race: string; bio: string; qq: string; email: string; avatar?: string }) => void;
  setView: (v: ViewState) => void;
}

/* ID card templates */
const CARD_TEMPLATES = [
  { id: 'vertical', image: '/sucai/id_card_vertical_bg.png', thumb: '/sucai/id_selector_vertical.png', label: '居民登记' },
  { id: 'horizontal', image: '/sucai/id_card_horizontal_bg.png', thumb: '/sucai/HENGWEIXUAN.png', label: '身份证' },
];

const PROFILE_CONTENT_MAX_WIDTH = 820;

// Filter out placeholder emails
function filterEmail(email: string | undefined): string {
  if (!email || email.endsWith('@lifurry.local')) return '';
  return email;
}

const ProfileView: React.FC<ProfileViewProps> = ({ t, user, setUser, setView }) => {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<'info' | 'id' | 'tickets' | 'apps' | 'badges'>('info');
  const cleanUser = { ...user, email: filterEmail(user.email), qq: localStorage.getItem('lifurry_qq') || user.qq || '' };
  const initialUserRef = useRef(cleanUser);
  const [tempUser, setTempUser] = useState(initialUserRef.current);

  // ID card form
  const [regName, setRegName] = useState('');
  const [regRace, setRegRace] = useState('');
  const [regBio, setRegBio] = useState('');
  const [regAvatar, setRegAvatar] = useState('');
  const [regAvatarFile, setRegAvatarFile] = useState<File | null>(null);
  const [regSaving, setRegSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(CARD_TEMPLATES[0].id);

  // Tickets
  const [walletTickets, setWalletTickets] = useState<WalletTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [showTicketQrModal, setShowTicketQrModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<WalletTicket | null>(null);
  const [ticketQrUrl, setTicketQrUrl] = useState('');
  const [loadingTicketQr, setLoadingTicketQr] = useState(false);

  // Badges
  const [badgeImages, setBadgeImages] = useState<Badge[]>([]);
  const [loadingBadges, setLoadingBadges] = useState(false);
  const [badgeMode, setBadgeMode] = useState<'list' | 'register'>('list');
  const [badgeRegImage, setBadgeRegImage] = useState('');
  const [badgeRegFile, setBadgeRegFile] = useState<File | null>(null);
  const [badgeRegName, setBadgeRegName] = useState('');
  const [editingBadgeV0Id, setEditingBadgeV0Id] = useState<number | null>(null);
  const [badgeSubmitting, setBadgeSubmitting] = useState(false);

  // ID cards list
  const [idCardMode, setIdCardMode] = useState<'list' | 'edit'>('list');
  const [allIdCards, setAllIdCards] = useState<V0IdCard[]>([]);
  const [editingIdCard, setEditingIdCard] = useState<V0IdCard | null>(null);
  const [idCardLocked, setIdCardLocked] = useState(false);

  // Profile avatar
  const [profileSaving, setProfileSaving] = useState(false);
  const profileAvatarInputRef = useRef<HTMLInputElement>(null);

  // Refs
  const badgeInputRef = useRef<HTMLInputElement>(null);
  const mobileTabsRef = useRef<HTMLDivElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Crop
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState('');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [cropTarget, setCropTarget] = useState<'profile' | 'idcard'>('idcard');

  const onCropComplete = useCallback((_: any, croppedPixels: { x: number; y: number; width: number; height: number }) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const mergeStoredOAuthAccount = useCallback((patch: Partial<OAuthAccount>) => {
    const stored = localStorage.getItem('oauth_account');
    if (!stored) return;
    try {
      const account = JSON.parse(stored);
      localStorage.setItem('oauth_account', JSON.stringify({ ...account, ...patch }));
    } catch {
      // ignore invalid cached account
    }
  }, []);

  const sidebarTabs = [
    { id: 'info' as const, icon: User, label: t.profile.tabs.info },
    { id: 'id' as const, icon: CreditCard, label: t.profile.tabs.id },
    { id: 'badges' as const, icon: Upload, label: t.profile.tabs.badges },
    { id: 'tickets' as const, icon: Ticket, label: t.profile.tabs.tickets },
    { id: 'apps' as const, icon: FileText, label: t.profile.tabs.apps },
  ];

  /* ========== Profile Save ========== */
  const handleSave = async () => {
    setProfileSaving(true);
    const tid = toast.loading('保存中...');
    try {
      const token = localStorage.getItem('oauth_token');
      if (token) {
        const API_BASE = import.meta.env.VITE_API_URL || '/api';
        const res = await fetch(`${API_BASE}/v0/account`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ username: tempUser.name, email: tempUser.email }),
        });
        const json = await res.json();
        if (!res.ok || json.code !== 0) throw new Error(json.message || `保存失败 (${res.status})`);
        const updatedAccount = json.data as Partial<OAuthAccount> | undefined;
        mergeStoredOAuthAccount({
          username: updatedAccount?.username ?? tempUser.name,
          email: updatedAccount?.email ?? tempUser.email,
        });
      }
      // QQ 存 localStorage（支持清空）
      if (tempUser.qq) { localStorage.setItem('lifurry_qq', tempUser.qq); }
      else { localStorage.removeItem('lifurry_qq'); }
      const { uid, ...rest } = tempUser;
      setUser(rest);
      toast.dismiss(tid);
      toast.success('已保存');
    } catch (err) {
      toast.dismiss(tid);
      toast.error('保存失败', String(err));
    } finally {
      setProfileSaving(false);
    }
  };

  /* ========== Avatar Select ========== */
  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>, target: 'profile' | 'idcard' = 'idcard') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropTarget(target);
    const reader = new FileReader();
    reader.onload = () => {
      setCropImageSrc(reader.result as string);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  /* ========== Crop Confirm ========== */
  const handleCropConfirm = async () => {
    if (!croppedAreaPixels) return;
    try {
      const blob = await getCroppedBlob(cropImageSrc, croppedAreaPixels);
      if (cropTarget === 'profile') {
        // Upload profile avatar to v0
        const tid = toast.loading('上传头像...');
        try {
          const uploadUrl = await badgeApi.uploadFile(new File([blob], 'avatar.png', { type: 'image/png' }));
          const token = localStorage.getItem('oauth_token');
          if (token) {
            const API_BASE = import.meta.env.VITE_API_URL || '/api';
            const res = await fetch(`${API_BASE}/v0/account`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify({ avatar: uploadUrl }),
            });
            const json = await res.json();
            if (!res.ok || json.code !== 0) throw new Error(json.message || `头像保存失败 (${res.status})`);
            const updatedAccount = json.data as Partial<OAuthAccount> | undefined;
            const nextAvatar = updatedAccount?.avatar || uploadUrl;
            mergeStoredOAuthAccount({ avatar: nextAvatar });
            setUser({ ...user, avatar: nextAvatar });
          } else {
            setUser({ ...user, avatar: uploadUrl });
          }
          toast.dismiss(tid);
          toast.success('头像已更新');
        } catch (err) {
          toast.dismiss(tid);
          toast.error('头像上传失败', String(err));
        }
        setCropModalOpen(false);
        return;
      }
      // ID card avatar — local preview
      const file = new File([blob], 'avatar.png', { type: 'image/png' });
      setRegAvatarFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setRegAvatar(reader.result as string);
        setCropModalOpen(false);
      };
      reader.onerror = () => {
        console.error('Avatar processing failed');
        setCropModalOpen(false);
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      console.error('Avatar processing failed:', err);
      setCropModalOpen(false);
    }
  };

  /* ========== ID Card Submit ========== */
  const handleRegSubmit = async () => {
    setRegSaving(true);
    const tid = toast.loading('提交中...');
    try {
      if (editingIdCard && editingIdCard.id) {
        // POST to /api/v0/id-card/{id}
        let bannerUrl = editingIdCard.banner || undefined;
        if (regAvatarFile) {
          bannerUrl = await badgeApi.uploadFile(regAvatarFile);
        }
        await idCardApi.updateIdCard(editingIdCard.id, {
          name: regName || undefined,
          ethnicity: regRace || undefined,
          sign: regBio || undefined,
          banner: bannerUrl,
        });
        toast.dismiss(tid);
        toast.success('身份证已更新');
        // Reload id cards
        const cards = await idCardApi.getMyIdCards();
        setAllIdCards(cards);
        setIdCardMode('list');
      } else {
        toast.dismiss(tid);
        toast.error('暂无身份证记录，请联系管理员');
      }
    } catch (err) {
      toast.dismiss(tid);
      toast.error('保存失败', String(err));
    } finally {
      setRegSaving(false);
    }
  };

  const buildFallbackQrUrl = (payload: string) =>
    `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(payload)}`;

  /* ========== Load Tickets ========== */
  useEffect(() => {
    if (activeTab !== 'tickets') return;
    let cancelled = false;
    const loadTickets = async () => {
      setLoadingTickets(true);
      try {
        const result = await ticketApi.getMyTickets();
        if (!cancelled) {
          if (result.success) { setWalletTickets(result.data); }
          /* 静默处理 */
        }
      } catch {
        /* 静默处理 */
      } finally {
        if (!cancelled) setLoadingTickets(false);
      }
    };
    loadTickets();
    return () => { cancelled = true; };
  }, [activeTab]);

  // 本地开发 mock 数据（仅 localhost）
  const IS_LOCAL = typeof window !== 'undefined' && window.location.hostname === 'localhost';
  const MOCK_ID_CARDS: V0IdCard[] = IS_LOCAL ? [
    { id: 901, orderId: 1, accountId: 1, ticketId: 1, activityId: 1, activityName: '狸想城 2026 接触季', status: 1, name: '测试狐', ethnicity: '狐', sign: '本地测试用', banner: '/sucai/id_card_vertical_bg.png' },
    { id: 902, orderId: 2, accountId: 1, ticketId: 1, activityId: 1, activityName: '狸想城 2026 接触季', status: 1, name: null, ethnicity: null, sign: null, banner: null },
  ] : [];
  const MOCK_BADGES: Badge[] = IS_LOCAL ? [
    { id: '901', imageUrl: '/sucai/id_card_vertical_bg.png', event: '测试兽牌', year: '2026', status: 'customizable', v0Id: 901, v0Status: 1, v0Name: '测试兽牌', v0Banner: '/sucai/id_card_vertical_bg.png' },
    { id: '902', imageUrl: '', event: '狸想城 2026 接触季', year: '2026', status: 'customizable', v0Id: 902, v0Status: 1, v0Name: null, v0Banner: null },
  ] : [];

  /* ========== Load Badges ========== */
  useEffect(() => {
    if (activeTab !== 'badges') return;
    let cancelled = false;
    const loadBadges = async () => {
      setLoadingBadges(true);
      try {
        const result = await badgeApi.getMyBadges();
        if (!cancelled) {
          if (result.success) { setBadgeImages(result.data.length > 0 ? result.data : MOCK_BADGES); }
          else { setBadgeImages(MOCK_BADGES); }
        }
      } catch {
        if (!cancelled) { setBadgeImages(MOCK_BADGES); }
      } finally {
        if (!cancelled) setLoadingBadges(false);
      }
    };
    loadBadges();
    return () => { cancelled = true; };
  }, [activeTab]);

  /* ========== Load ID Cards ========== */
  useEffect(() => {
    if (activeTab !== 'id') return;
    let cancelled = false;
    const load = async () => {
      try {
        const cards = await idCardApi.getMyIdCards();
        if (!cancelled) { setAllIdCards(cards.length > 0 ? cards : MOCK_ID_CARDS); }
      } catch {
        if (!cancelled) { setAllIdCards(MOCK_ID_CARDS); }
      }
    };
    load();
    return () => { cancelled = true; };
  }, [activeTab]);

  const enterIdCardEdit = (card: V0IdCard) => {
    setEditingIdCard(card);
    setRegName(card.name || '');
    setRegRace(card.ethnicity || '');
    setRegBio(card.sign || '');
    setRegAvatar(card.banner || '');
    setRegAvatarFile(null);
    setIdCardLocked(card.status >= 2);
    setIdCardMode('edit');
  };

  /* ========== Ticket QR ========== */
  const handleOpenTicketQr = (ticket: WalletTicket) => {
    setSelectedTicket(ticket);
    const payload = ticket.qrCodePayload || ticket.id;
    setTicketQrUrl(buildFallbackQrUrl(payload));
    setShowTicketQrModal(true);
    setLoadingTicketQr(false);
  };

  /* ========== Badge Submit ========== */
  const handleBadgeSubmit = async () => {
    if (!badgeRegFile) { badgeInputRef.current?.click(); return; }
    setBadgeSubmitting(true);
    const tid = toast.loading('上传兽牌...');
    try {
      const uploadUrl = await badgeApi.uploadFile(badgeRegFile);
      if (editingBadgeV0Id) {
        await badgeApi.updateFurryCard(editingBadgeV0Id, {
          name: badgeRegName || undefined,
          banner: uploadUrl,
        });
      }
      toast.dismiss(tid);
      toast.success('兽牌已更新');
      // Reload
      const result = await badgeApi.getMyBadges();
      if (result.success) setBadgeImages(result.data);
      setBadgeMode('list');
    } catch (err) {
      toast.dismiss(tid);
      toast.error('兽牌上传失败', String(err));
    } finally {
      setBadgeSubmitting(false);
    }
  };

  const scrollMobileTabs = (direction: 'left' | 'right') => {
    if (!mobileTabsRef.current) return;
    mobileTabsRef.current.scrollBy({
      left: direction === 'left' ? -180 : 180,
      behavior: 'smooth',
    });
  };

  return (
    <div className="h-[100dvh] w-full bg-[#fdfdf9] pt-24 relative overflow-hidden flex flex-col">
      <ToastEl toasts={toast.toasts} />
      <div className="w-full flex flex-col md:flex-row mx-auto px-4 sm:px-6 md:px-6 flex-1 min-h-0 pb-4" style={{ maxWidth: 1200 }}>

        {/* ===== Left Sidebar ===== */}
        <div className="w-full shrink-0 bg-white md:w-[249px] md:max-h-full md:overflow-y-auto">

          {/* User Info */}
          <div className="flex items-center gap-4 p-5 md:p-[23px_22px]">
            <div
              className="shrink-0 rounded-full bg-white overflow-hidden flex items-center justify-center"
              style={{ width: 64, height: 64, border: '2px solid #f0f0f0' }}
            >
              {user.avatar ? (
                <img src={proxyAvatarUrl(user.avatar)} alt="" className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8 text-gray-300" />
              )}
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-bold text-base" style={{ color: '#212121' }}>
                {user.name}
              </span>
              <span className="text-xs" style={{ color: '#bdbdbd' }}>
                UID{user.uid}
              </span>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="relative">
            <button
              type="button"
              className="md:hidden absolute left-1 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white border border-[#f0f0f0] text-[#888] text-base leading-none"
              onClick={() => scrollMobileTabs('left')}
              aria-label="向左滚动标签"
            >
              ‹
            </button>
            <button
              type="button"
              className="md:hidden absolute right-1 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white border border-[#f0f0f0] text-[#888] text-base leading-none"
              onClick={() => scrollMobileTabs('right')}
              aria-label="向右滚动标签"
            >
              ›
            </button>
          <div
            ref={mobileTabsRef}
            className="flex md:flex-col gap-0 md:gap-3 overflow-x-auto md:overflow-x-visible px-10 md:px-[22px] md:mt-5 pb-2 md:pb-0 hide-scrollbar scroll-smooth"
          >
            {sidebarTabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="relative flex items-center bg-white cursor-pointer whitespace-nowrap border-none"
                  style={{
                    gap: 10,
                    padding: '8px 16px',
                  }}
                >
                  <div
                    className="hidden md:block shrink-0"
                    style={{
                      width: 4,
                      height: 56,
                      backgroundColor: isActive ? '#df6d0a' : 'transparent',
                    }}
                  />
                  <tab.icon
                    className="shrink-0"
                    style={{ width: 20, height: 20, color: isActive ? '#df6d0a' : '#212121' }}
                  />
                  <span className="text-sm md:text-base" style={{ fontWeight: 500, color: isActive ? '#df6d0a' : '#212121' }}>
                    {tab.label}
                  </span>
                  {isActive && (
                    <div className="md:hidden absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-[#df6d0a] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
          </div>
        </div>

        {/* ===== Right Content Area ===== */}
        <div className="w-full md:flex-1 min-w-0 bg-white relative mt-3 md:mt-0 md:ml-[15px]">

          {/* === Personal Info Tab === */}
          <div style={{ display: activeTab === 'info' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
            <div className="w-full mx-auto" style={{ maxWidth: PROFILE_CONTENT_MAX_WIDTH }}>
              {/* Avatar with hover overlay + click to upload */}
              <div className="flex justify-center mt-4 md:mt-8">
                <div
                  className="group relative rounded-full bg-white overflow-hidden flex items-center justify-center cursor-pointer"
                  style={{ width: 100, height: 100, border: '2px solid #f0f0f0' }}
                  onClick={() => profileAvatarInputRef.current?.click()}
                >
                  {user.avatar ? (
                    <img src={proxyAvatarUrl(user.avatar)} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-gray-300" />
                  )}
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
                  >
                    <Camera style={{ width: 20, height: 20, color: '#fff' }} />
                    <span style={{ fontSize: 11, color: '#fff', marginTop: 4 }}>{t.profile.card.upload}</span>
                  </div>
                </div>
                <input
                  ref={profileAvatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => handleAvatarSelect(e, 'profile')}
                />
              </div>

              {/* Form Fields */}
              <div
                className="flex flex-col gap-4 w-full max-w-[520px] mx-auto mt-6 md:mt-[35px] px-4 md:px-0"
              >
                {/* Nickname */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                  <label className="shrink-0 sm:text-right text-sm font-medium sm:w-14" style={{ color: '#212121' }}>
                    {t.profile.infoForm.nickname}
                  </label>
                  <input
                    value={tempUser.name}
                    onChange={e => setTempUser({ ...tempUser, name: e.target.value })}
                    placeholder={t.profile.infoForm.nicknamePlaceholder}
                    className="outline-none flex-1 text-sm"
                    style={{ padding: '8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                  />
                </div>

                {/* QQ */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                  <label className="shrink-0 sm:text-right text-sm font-medium sm:w-14" style={{ color: '#212121' }}>
                    {t.profile.infoForm.qq}
                  </label>
                  <input
                    value={tempUser.qq}
                    onChange={e => setTempUser({ ...tempUser, qq: e.target.value })}
                    placeholder={t.profile.infoForm.qqPlaceholder}
                    className="outline-none flex-1 text-sm"
                    style={{ padding: '8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                  <label className="shrink-0 sm:text-right text-sm font-medium sm:w-14" style={{ color: '#212121' }}>
                    {t.profile.infoForm.email}
                  </label>
                  <input
                    value={tempUser.email}
                    onChange={e => setTempUser({ ...tempUser, email: e.target.value })}
                    placeholder={t.profile.infoForm.emailPlaceholder}
                    className="outline-none flex-1 text-sm"
                    style={{ padding: '8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                  />
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-center mt-8 md:mt-10">
                <button
                  onClick={handleSave}
                  disabled={profileSaving}
                  className="cursor-pointer disabled:opacity-60"
                  style={{ backgroundColor: '#df6d0a', color: '#fff', fontSize: 14, fontWeight: 700, padding: '8px 86px', borderRadius: 4, border: 'none' }}
                >
                  {profileSaving ? '保存中...' : t.profile.infoForm.save}
                </button>
              </div>
            </div>
          </div>

          {/* === ID Card Tab === */}
          <div style={{ display: activeTab === 'id' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
            <div className="w-full mx-auto" style={{ maxWidth: PROFILE_CONTENT_MAX_WIDTH }}>

              {/* --- ID Card List View --- */}
              {idCardMode === 'list' && (() => {
                if (allIdCards.length === 0) return (
                  <div className="min-h-[460px] flex items-center justify-center w-full">
                    <div className="flex flex-col items-center gap-3">
                      <img src="/sucai/没有的资源.png" alt="" className="w-48 h-auto object-contain" />
                      <span className="text-sm"><span style={{ color: '#bdbdbd' }}>暂无身份证，</span><span className="font-bold cursor-pointer" style={{ color: '#df6d0a' }} onClick={() => setView('tickets')}>前往购票</span></span>
                    </div>
                  </div>
                );

                return (
                  <div className="grid gap-6 sm:gap-8" style={{ gridTemplateColumns: 'repeat(auto-fill, 251px)' }}>
                    {allIdCards.map(card => {
                      const isConfigured = !!(card.name || card.banner);
                      return (
                      <div key={card.id} className="cursor-pointer" onClick={() => enterIdCardEdit(card)}>
                        <div className="relative overflow-hidden" style={{
                          width: 251, height: Math.round(251 * 1720 / 1228), borderRadius: 16,
                          boxShadow: '0 2px 5.25px rgba(0,0,0,0.25)',
                        }}>
                          {isConfigured ? (<>
                          <img src="/sucai/id_card_vertical_bg.png" alt="身份证" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                          {card.banner && (
                            <img src={card.banner} alt="头像" className="absolute object-cover" style={{ top: 39, left: 59, width: 138, height: 138 }} />
                          )}
                          <div className="absolute flex items-center justify-center" style={{ top: '62%', left: 0, width: '100%', height: '5%', marginTop: -22, marginBottom: -22 }}>
                            <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 23, fontWeight: 400, letterSpacing: 1, whiteSpace: 'nowrap', height: 64, WebkitTextStroke: '1px #fff', paintOrder: 'stroke fill' }}>
                              {card.name || ''}
                            </span>
                          </div>
                          </>) : (
                            <img src="/sucai/没配置.png" alt="未配置" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                          )}
                          {card.status === 1 && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#df6d0a', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>可定制</div>
                          )}
                          {card.status === 2 && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#ff9800', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>已提交</div>
                          )}
                          {card.status === 3 && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#d32f2f', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>制作中</div>
                          )}
                          {card.status >= 4 && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#4caf50', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>已完成</div>
                          )}
                        </div>
                        <div className="flex items-center justify-center gap-2 mt-3">
                          <div style={{ width: 3, height: 18, backgroundColor: '#df6d0a', borderRadius: 2 }} />
                          <span className="text-sm" style={{ color: '#212121' }}>接触季</span>
                          <span className="text-xs font-medium" style={{ color: '#cecece', fontFamily: 'Montserrat, sans-serif' }}>2026</span>
                        </div>
                      </div>
                    ); })}
                  </div>
                );
              })()}

              {/* --- ID Card Edit View --- */}
              {idCardMode !== 'list' && (
                <div>
                  {/* Back button */}
                  <button
                    onClick={() => setIdCardMode('list')}
                    className="flex items-center gap-1 mb-4 cursor-pointer bg-transparent border-none"
                    style={{ color: '#df6d0a', fontSize: 14, fontWeight: 600, padding: 0 }}
                  >
                    <ChevronLeft style={{ width: 18, height: 18 }} />
                    返回列表
                  </button>

                  <div className="w-full flex flex-col gap-8 xl:flex-row xl:items-start xl:gap-10">
                    {/* Left: Form */}
                    <div className="w-full max-w-[360px] min-w-0 xl:flex-none">
                      <div className="relative mb-6">
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-[3px] h-5 bg-[#df6d0a] rounded-sm" />
                          <span className="text-sm font-medium" style={{ color: '#212121' }}>接触季</span>
                          <span className="text-xs font-medium" style={{ color: '#cecece', fontFamily: 'Montserrat, sans-serif' }}>2026</span>
                        </div>
                        <div className="flex items-start justify-between gap-4" style={{ width: 262, height: 40 }}>
                          <h2
                            className="text-3xl md:text-[40px] font-normal leading-none"
                            style={{ color: '#df6d0a', fontFamily: 'NanoByongGyeHei, sans-serif' }}
                          >
                            居民登记
                          </h2>
                          <div
                            className="opacity-50 hidden md:grid grid-cols-11 gap-[2px]"
                            style={{ width: 108, height: 26, marginTop: 9, marginBottom: 9, marginLeft: -21, marginRight: -21 }}
                          >
                            {Array.from({ length: 33 }).map((_, i) => (
                              <div key={i} className="w-2 h-2 rounded-sm" style={{ backgroundColor: '#bdbdbd80', visibility: [8, 9, 10, 21].includes(i) ? 'hidden' : 'visible' }} />
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Avatar upload */}
                      <div className="flex items-center justify-center gap-4 mb-6 max-w-[420px] ml-20">
                        <div
                          className="relative shrink-0 overflow-hidden cursor-pointer group"
                          style={{ width: 96, height: 96, borderRadius: 8, backgroundColor: '#fafafa', border: '1px solid #cecece' }}
                          onClick={() => { if (!idCardLocked) avatarInputRef.current?.click(); }}
                        >
                          {regAvatar ? (
                            <img src={regAvatar} alt="头像" className="w-full h-full object-cover" />
                          ) : (
                            <img src="/sucai/id_upload_placeholder.png" alt="上传照片" className="w-full h-full object-cover" />
                          )}
                          {!idCardLocked && (
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}>
                              <Camera className="w-6 h-6 text-white" />
                            </div>
                          )}
                          <input
                            ref={avatarInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => handleAvatarSelect(e, 'idcard')}
                          />
                        </div>
                      </div>

                      {/* Form fields */}
                      <div className="flex flex-col gap-4 max-w-[420px]">
                        <div className="flex items-center gap-4">
                          <label className="shrink-0 text-sm font-medium w-16 text-right" style={{ color: '#212121' }}>姓名</label>
                          <div className="relative flex-1">
                            <input
                              value={regName}
                              onChange={e => setRegName(e.target.value)}
                              disabled={idCardLocked}
                              placeholder=""
                              maxLength={6}
                              className="outline-none w-full text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                              style={{ padding: '8px 44px 8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#bdbdbd' }}>{regName.length}/6</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <label className="shrink-0 text-sm font-medium w-16 text-right" style={{ color: '#212121' }}>种族</label>
                          <div className="relative flex-1">
                            <input
                              value={regRace}
                              onChange={e => setRegRace(e.target.value)}
                              disabled={idCardLocked}
                              placeholder=""
                              maxLength={2}
                              className="outline-none w-full text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                              style={{ padding: '8px 44px 8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#bdbdbd' }}>{regRace.length}/2</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-4">
                          <label className="shrink-0 text-sm font-medium w-16 text-right pt-2" style={{ color: '#212121' }}>个人简介</label>
                          <div className="relative flex-1">
                            <textarea
                              value={regBio}
                              onChange={e => setRegBio(e.target.value)}
                              disabled={idCardLocked}
                              placeholder=""
                              maxLength={78}
                              rows={3}
                              className="outline-none w-full text-sm resize-none disabled:opacity-60 disabled:cursor-not-allowed"
                              style={{ padding: '8px 56px 8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                            />
                            <span className="pointer-events-none absolute right-3 top-2 text-xs" style={{ color: '#bdbdbd' }}>{regBio.length}/78</span>
                          </div>
                        </div>
                      </div>

                      {/* Submit button */}
                      {!idCardLocked && (
                        <div className="mt-8 max-w-[420px] ml-20 flex justify-center">
                          <button
                            onClick={() => setShowConfirmModal(true)}
                            disabled={regSaving}
                            className="cursor-pointer disabled:opacity-60"
                            style={{ backgroundColor: '#df6d0a', color: '#fff', fontSize: 14, fontWeight: 700, padding: '8px 86px', borderRadius: 4, border: 'none' }}
                          >
                            {regSaving ? '保存中...' : '完成'}
                          </button>
                        </div>
                      )}
                      {idCardLocked && (
                        <div className="mt-6 max-w-[420px] ml-20 text-center">
                          <span className="text-sm" style={{ color: '#bdbdbd' }}>已提交，无法修改</span>
                        </div>
                      )}
                    </div>

                    {/* Right: Preview */}
                    <div className="flex flex-col items-center gap-3 shrink-0 w-full xl:w-[370px] xl:max-w-[370px]">
                      <div className="w-full h-[352px] flex items-end justify-center">
                        {selectedTemplate === 'vertical' ? (
                          <div
                            className="relative overflow-hidden"
                            style={{ width: 251, height: Math.round(251 * 1720 / 1228), borderRadius: 16, boxShadow: '0 2px 5.25px rgba(0,0,0,0.25)' }}
                          >
                            <img src="/sucai/id_card_vertical_bg.png" alt="身份证" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                            {regAvatar && (
                              <img src={regAvatar} alt="头像" className="absolute object-cover" style={{ top: 39, left: 59, width: 138, height: 138 }} />
                            )}
                            <div className="absolute flex items-center justify-center" style={{ top: '62%', left: '0', width: '100%', height: '5%', marginTop: '-22px', marginBottom: '-22px' }}>
                              <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 23, fontWeight: 400, letterSpacing: 1, whiteSpace: 'nowrap', height: 64, WebkitTextStroke: '1px #fff', paintOrder: 'stroke fill' }}>
                                {regName}
                              </span>
                            </div>
                            <div className="absolute" style={{ top: 206, left: 162, marginLeft: 3, marginRight: 3, marginTop: 1, marginBottom: 1 }}>
                              <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 10, fontWeight: 700, height: 101 }}>
                                NO.{(user.uid || '000000').padStart(6, '0')}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div
                            className="relative overflow-hidden"
                            style={{ width: 370, height: Math.round(370 * 1200 / 1900), borderRadius: 12, boxShadow: '0 2px 5.25px rgba(0,0,0,0.25)' }}
                          >
                            <img src="/sucai/id_card_horizontal_bg.png" alt="身份证" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                            {regAvatar && (
                              <img src={regAvatar} alt="头像" className="absolute object-cover" style={{ top: 62, left: 24, width: '22.4%', height: '36.8%', borderRadius: 4 }} />
                            )}
                            <div className="absolute flex items-center" style={{ top: '23%', left: '51%', height: '8.5%' }}>
                              <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 11, fontWeight: 300, whiteSpace: 'nowrap' }}>{regName || ''}</span>
                            </div>
                            <div className="absolute flex items-center" style={{ top: '35%', left: '51%', width: 86, height: 11, marginLeft: 11, marginRight: 11, marginTop: -7, marginBottom: -7 }}>
                              <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 10, fontWeight: 300, whiteSpace: 'nowrap', width: 51, marginLeft: -11, marginRight: -11, paddingTop: 4, paddingBottom: 4, height: 2 }}>{regRace || ''}</span>
                            </div>
                            <div className="absolute flex items-center" style={{ top: 105, left: 274, height: '8.5%', marginTop: -28, marginBottom: -28 }}>
                              <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 10, fontWeight: 300, whiteSpace: 'nowrap' }}>{(user.uid || '000000').padStart(6, '0')}</span>
                            </div>
                            <div className="absolute overflow-hidden" style={{ top: '49%', left: '51%', width: '46%', height: 50, marginTop: 14, marginLeft: -40 }}>
                              <span className="line-clamp-3" style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 8, fontWeight: 300, lineHeight: 1.5, wordBreak: 'break-all' }}>{regBio || ''}</span>
                            </div>
                            <div className="absolute" style={{ left: 83, top: 187, marginLeft: -56, marginRight: -56 }}>
                              <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 7, fontWeight: 300 }}>NO.{(user.uid || '000000').padStart(6, '0')}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div style={{ color: '#bdbdbd', fontSize: 10, textAlign: 'center' }}>*预览图仅供参考，请以实物为准</div>

                      {/* Label */}
                      <div className="flex items-center gap-2">
                        <div className="w-[3px] h-5 bg-[#df6d0a] rounded-sm" />
                        <span className="text-xs font-medium" style={{ color: '#212121', fontFamily: 'Montserrat, sans-serif' }}>通行证</span>
                      </div>

                      {/* Template selector */}
                      <div className="flex items-center gap-4 mt-4">
                        {CARD_TEMPLATES.map(tpl => (
                          <button
                            key={tpl.id}
                            onClick={() => setSelectedTemplate(tpl.id)}
                            className="overflow-hidden cursor-pointer"
                            style={{
                              width: 56, height: 56, borderRadius: 4, border: '1px solid #e5e5e5',
                              boxShadow: selectedTemplate === tpl.id ? '0 0 0 2px #df6d0a' : 'none',
                              backgroundColor: '#fff', padding: 0, boxSizing: 'border-box',
                            }}
                          >
                            <img src={tpl.thumb} alt={tpl.label} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* === Tickets Tab === */}
          <div style={{ display: activeTab === 'tickets' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
            <div className="w-full mx-auto" style={{ maxWidth: PROFILE_CONTENT_MAX_WIDTH }}>
              <div className="min-h-[460px] flex justify-center items-start">
                {loadingTickets ? (
                  <span className="text-sm" style={{ color: '#bdbdbd' }}>加载票夹中...</span>
                ) : walletTickets.length > 0 ? (
                  <div className="w-full pt-2 flex flex-wrap items-start justify-center gap-6">
                    {walletTickets.map(ticket => (
                      <button
                        key={ticket.id}
                        type="button"
                        onClick={() => handleOpenTicketQr(ticket)}
                        className="cursor-pointer p-0 border-none bg-transparent"
                      >
                        <img
                          src={ticket.verified ? '/sucai/YIHEYANPIAO.png' : '/sucai/WEIHEYANPIAO.png'}
                          alt={ticket.verified ? '已核验票' : '未核验票'}
                          className="w-full max-w-[672px] h-auto object-contain"
                          draggable={false}
                        />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="min-h-[460px] flex items-center justify-center w-full">
                    <div className="flex flex-col items-center gap-3">
                      <img src="/sucai/没有的资源.png" alt="" className="w-48 h-auto object-contain" />
                      <span className="text-sm"><span style={{ color: '#bdbdbd' }}>暂无票券，</span><span className="font-bold cursor-pointer" style={{ color: '#df6d0a' }} onClick={() => setView('tickets')}>前往购票</span></span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* === Applications Tab === */}
          <div style={{ display: activeTab === 'apps' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
            <div className="w-full mx-auto" style={{ maxWidth: PROFILE_CONTENT_MAX_WIDTH }}>
              {[
                { id: 'market', icon: Store, bg: '#fef3e7', url: 'https://icntpgvmta29.feishu.cn/share/base/form/shrcneU7KPK5yoIICzL5EkjNEwe' },
                { id: 'kol', icon: Megaphone, bg: '#e8f5e9', url: 'https://icntpgvmta29.feishu.cn/share/base/form/shrcnuJ8cgZGouDc7W6qkfhxe0f' },
                { id: 'creator', icon: Brush, bg: '#fff3e0', url: 'https://icntpgvmta29.feishu.cn/share/base/form/shrcnhmbxUXe63OjIot8tLJv3Df' },
                { id: 'volunteer', icon: HeartHandshake, bg: '#fce4ec', url: 'https://icntpgvmta29.feishu.cn/share/base/form/shrcn1Q4ERADDJgsJ03jqXmCLye' },
              ].map(app => {
                const appData = t.profile.apps[app.id as keyof typeof t.profile.apps];
                const title = appData && typeof appData === 'object' && 'title' in appData ? (appData as { title: string }).title : '';
                const desc = appData && typeof appData === 'object' && 'desc' in appData ? (appData as { desc: string }).desc : '';
                return (
                  <div
                    key={app.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    style={{ padding: '16px 20px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 12, marginBottom: 16 }}
                  >
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="flex items-center justify-center shrink-0">
                        <app.icon style={{ width: 24, height: 24, color: '#212121' }} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm sm:text-[15px] font-bold truncate" style={{ color: '#df6d0a', marginBottom: 4 }}>{title}</div>
                        <div className="text-xs" style={{ color: '#212121' }}>{desc}</div>
                      </div>
                    </div>
                    <button
                      className="shrink-0 cursor-pointer self-start sm:self-auto"
                      style={{ padding: '8px 24px', backgroundColor: '#df6d0a', color: '#fff', fontWeight: 700, fontSize: 13, borderRadius: 4, border: 'none' }}
                      onClick={() => window.open((app as any).url, '_blank')}
                    >
                      {t.profile.apps.apply}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* === Badges Tab === */}
          <div style={{ display: activeTab === 'badges' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
            <div className="w-full mx-auto" style={{ maxWidth: PROFILE_CONTENT_MAX_WIDTH }}>
              <input ref={badgeInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setBadgeRegFile(file);
                const reader = new FileReader();
                reader.onload = () => setBadgeRegImage(reader.result as string);
                reader.readAsDataURL(file);
                e.target.value = '';
              }} />

              {badgeMode === 'list' && (() => {
                if (badgeImages.length === 0) return (
                  <div className="min-h-[460px] flex items-center justify-center w-full">
                    <div className="flex flex-col items-center gap-3">
                      <img src="/sucai/没有的资源.png" alt="" className="w-48 h-auto object-contain" />
                      <span className="text-sm"><span style={{ color: '#bdbdbd' }}>暂无兽牌，</span><span className="font-bold cursor-pointer" style={{ color: '#df6d0a' }} onClick={() => setView('tickets')}>前往购票</span></span>
                    </div>
                  </div>
                );

                return (
                <div className="grid gap-6 sm:gap-8" style={{ gridTemplateColumns: 'repeat(auto-fill, 251px)' }}>
                  {badgeImages.map(badge => {
                    const hasDarkOverlay = badge.status === 'producing' || badge.status === 'customizable';
                    const hasImage = !!badge.imageUrl;
                    return (
                    <div key={badge.id} className="cursor-pointer" onClick={() => {
                      if (badge.v0Id) setEditingBadgeV0Id(badge.v0Id);
                      setBadgeRegImage(badge.imageUrl || ''); setBadgeRegFile(null); setBadgeRegName(badge.v0Name || '');
                      setBadgeMode('register');
                    }}>
                      <div className="relative overflow-hidden flex" style={{ width: 251, height: 357, borderRadius: 16, boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }}>
                        <div className="shrink-0" style={{ width: 32, backgroundColor: '#df6d0a' }} />
                        <div className="relative flex-1 overflow-hidden" style={{ backgroundColor: '#fff' }}>
                          {hasImage ? (
                            <img src={badge.imageUrl} alt={badge.event} className="w-full h-full object-cover" />
                          ) : (
                            <img src="/sucai/没配置.png" alt="未配置" className="w-full h-full object-cover" />
                          )}
                          <span className="absolute top-2 right-2" style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 16, fontWeight: 400, WebkitTextStroke: '0.5px #fff', paintOrder: 'stroke fill' }}>狸想城</span>
                          {badge.status === 'customizable' && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#df6d0a', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>可定制</div>
                          )}
                          {badge.status === 'pending' && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#ff9800', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>已提交</div>
                          )}
                          {badge.status === 'producing' && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#d32f2f', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>制作中</div>
                          )}
                          {badge.status === 'verified' && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#4caf50', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>已完成</div>
                          )}
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 flex items-end pl-10 pb-3" style={{
                          height: 107,
                          background: hasDarkOverlay
                            ? 'linear-gradient(to bottom, rgba(223,109,10,0) 0%, rgba(180,80,0,0.85) 60%, rgba(140,55,0,1) 100%)'
                            : 'linear-gradient(to bottom, rgba(223,109,10,0) 0%, rgba(223,109,10,1) 100%)',
                        }}>
                          <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 23, fontWeight: 400, letterSpacing: 1, whiteSpace: 'nowrap', WebkitTextStroke: '1px #fff', paintOrder: 'stroke fill' }}>{badge.event}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-2 mt-3">
                        <div style={{ width: 3, height: 18, backgroundColor: '#df6d0a', borderRadius: 2 }} />
                        <span className="text-sm" style={{ color: '#212121' }}>接触季</span>
                        <span className="text-xs font-medium" style={{ color: '#cecece', fontFamily: 'Montserrat, sans-serif' }}>2026</span>
                      </div>
                    </div>
                    );
                  })}
                </div>
                );
              })()}

              {badgeMode !== 'list' && (() => {
                const editingBadge = badgeImages.find(b => b.v0Id === editingBadgeV0Id);
                const badgeLocked = editingBadge ? (editingBadge.v0Status || 0) >= 2 : false;
                return (
                <div className="w-full flex flex-col items-center gap-8 xl:flex-row xl:items-start xl:gap-10">
                  <div className="w-full max-w-[360px] min-w-0 xl:flex-none">
                    {/* Back button */}
                    <button
                      onClick={() => setBadgeMode('list')}
                      className="flex items-center gap-1 mb-4 cursor-pointer bg-transparent border-none"
                      style={{ color: '#df6d0a', fontSize: 14, fontWeight: 600, padding: 0 }}
                    >
                      <ChevronLeft style={{ width: 18, height: 18 }} />
                      返回列表
                    </button>

                    <div className="relative mb-6">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-[3px] h-5 bg-[#df6d0a] rounded-sm" />
                        <span className="text-sm font-medium" style={{ color: '#212121' }}>接触季</span>
                        <span className="text-xs font-medium" style={{ color: '#cecece', fontFamily: 'Montserrat, sans-serif' }}>2026</span>
                      </div>
                      <div className="flex items-start justify-between gap-4" style={{ width: 262, height: 40 }}>
                        <h2
                          className="text-3xl md:text-[40px] font-normal leading-none"
                          style={{ color: '#df6d0a', fontFamily: 'NanoByongGyeHei, sans-serif' }}
                        >
                          兽牌登记
                        </h2>
                        <div
                          className="opacity-50 hidden md:grid grid-cols-11 gap-[2px]"
                          style={{ width: 108, height: 26, marginTop: 9, marginBottom: 9, marginLeft: -21, marginRight: -21 }}
                        >
                          {Array.from({ length: 33 }).map((_, i) => (
                            <div key={i} className="w-2 h-2 rounded-sm" style={{ backgroundColor: '#bdbdbd80', visibility: [8, 9, 10, 21].includes(i) ? 'hidden' : 'visible' }} />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-4 mb-6 max-w-[420px] md:ml-20">
                      <div
                        className="relative shrink-0 overflow-hidden cursor-pointer group"
                        style={{ width: 96, height: 96, borderRadius: 8, backgroundColor: '#fafafa', border: '1px solid #cecece' }}
                        onClick={() => !badgeLocked && badgeInputRef.current?.click()}
                      >
                        {badgeRegImage ? (
                          <img src={badgeRegImage} alt="预览" className="w-full h-full object-cover" />
                        ) : (
                          <img src="/sucai/id_upload_placeholder.png" alt="上传照片" className="w-full h-full object-cover" />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}>
                          <Camera className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 max-w-[420px]">
                      <div className="flex items-center gap-4">
                        <label className="shrink-0 text-sm font-medium w-16 text-right" style={{ color: '#212121' }}>姓名</label>
                        <div className="relative flex-1">
                          <input
                            value={badgeRegName}
                            onChange={e => { if (e.target.value.length <= 8) setBadgeRegName(e.target.value); }}
                            disabled={badgeLocked}
                            maxLength={8}
                            className="outline-none w-full text-sm disabled:opacity-60"
                            style={{ padding: '8px 44px 8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                          />
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#bdbdbd' }}>{badgeRegName.length}/8</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 max-w-[420px] md:ml-20 flex justify-center">
                      <button
                        className="cursor-pointer w-full sm:w-auto disabled:opacity-60"
                        disabled={badgeSubmitting || badgeLocked}
                        style={{ backgroundColor: '#df6d0a', color: '#fff', fontSize: 14, fontWeight: 700, padding: '8px 86px', borderRadius: 4, border: 'none' }}
                        onClick={handleBadgeSubmit}
                      >
                        {badgeLocked ? '已锁定' : badgeSubmitting ? '上传中...' : '完成'}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-3 shrink-0 w-full xl:w-[370px] xl:max-w-[370px]">
                    <div className="relative overflow-hidden flex" style={{ width: 251, height: 357, borderRadius: 16, boxShadow: '0 2px 5.25px rgba(0,0,0,0.25)' }}>
                      <div className="shrink-0" style={{ width: 32, backgroundColor: '#df6d0a' }} />
                      <div className="relative flex-1 overflow-hidden" style={{ backgroundColor: '#fff' }}>
                        {badgeRegImage ? <img src={badgeRegImage} alt="预览" className="w-full h-full object-cover" /> : <div className="w-full h-full" />}
                        <span className="absolute top-2 right-2" style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 16, fontWeight: 400, WebkitTextStroke: '0.5px #fff', paintOrder: 'stroke fill' }}>狸想城</span>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 flex items-end pl-10 pb-3" style={{ height: 107, background: 'linear-gradient(to bottom, rgba(223,109,10,0) 0%, rgba(223,109,10,1) 100%)' }}>
                        <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 23, fontWeight: 400, letterSpacing: 1, whiteSpace: 'nowrap', WebkitTextStroke: '1px #fff', paintOrder: 'stroke fill' }}>
                          {badgeRegName || ''}
                        </span>
                      </div>
                    </div>
                    <div style={{ color: '#bdbdbd', fontSize: 10, textAlign: 'center' }}>*预览图仅供参考，请以实物为准</div>
                    <div className="flex items-center gap-2">
                      <div className="w-[3px] h-5 bg-[#df6d0a] rounded-sm" />
                      <span className="text-xs font-medium" style={{ color: '#212121', fontFamily: 'Montserrat, sans-serif' }}>兽牌</span>
                    </div>
                  </div>
                </div>
              ); })()}
            </div>
          </div>
        </div>
      </div>

      {/* === Crop Modal === */}
      {cropModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: '#00000066' }}
          onClick={() => setCropModalOpen(false)}
        >
          <div
            className="relative flex flex-col"
            style={{ width: 500, maxWidth: 'calc(100vw - 32px)', backgroundColor: '#fff', borderRadius: 16, padding: 24 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-1">
              <div>
                <h3 className="font-bold" style={{ color: '#df6d0a', fontSize: 16 }}>图片裁剪</h3>
                <p className="mt-1" style={{ color: '#bdbdbd', fontSize: 12 }}>*确认后将上传头像</p>
              </div>
              <button onClick={() => setCropModalOpen(false)} className="cursor-pointer shrink-0" style={{ background: 'none', border: 'none', padding: 4 }}>
                <X style={{ width: 20, height: 20, color: '#bdbdbd' }} />
              </button>
            </div>
            <div className="relative w-full mt-3" style={{ height: 300, backgroundColor: '#cecece', borderRadius: 4, overflow: 'hidden' }}>
              <Cropper image={cropImageSrc} crop={crop} zoom={zoom} aspect={1} minZoom={1} maxZoom={4} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onCropComplete} />
            </div>
            <div className="flex items-center gap-3 mt-3">
              <button onClick={() => setZoom(z => Math.max(1, z - 0.2))} className="cursor-pointer shrink-0 flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 4, border: '1px solid #ddd', background: '#fff', color: '#666', fontSize: 16, fontWeight: 700 }}>-</button>
              <input type="range" min={1} max={4} step={0.05} value={zoom} onChange={e => setZoom(Number(e.target.value))} className="flex-1" style={{ accentColor: '#df6d0a', height: 4 }} />
              <button onClick={() => setZoom(z => Math.min(4, z + 0.2))} className="cursor-pointer shrink-0 flex items-center justify-center" style={{ width: 28, height: 28, borderRadius: 4, border: '1px solid #ddd', background: '#fff', color: '#666', fontSize: 16, fontWeight: 700 }}>+</button>
              <span style={{ color: '#999', fontSize: 11, minWidth: 36, textAlign: 'right' }}>{Math.round(zoom * 100)}%</span>
            </div>
            <div className="flex items-center justify-center gap-8 mt-4">
              <button onClick={handleCropConfirm} className="cursor-pointer" style={{ backgroundColor: '#df6d0a', color: '#fff', fontSize: 14, fontWeight: 700, padding: '8px 43px', borderRadius: 4, border: 'none', whiteSpace: 'nowrap', minWidth: 100 }}>确认</button>
              <button onClick={() => setCropModalOpen(false)} className="cursor-pointer" style={{ backgroundColor: '#df6d0a33', color: '#df6d0a', fontSize: 14, fontWeight: 700, padding: '8px 43px', borderRadius: 4, border: 'none', whiteSpace: 'nowrap', minWidth: 100 }}>取消</button>
            </div>
          </div>
        </div>
      )}

      {/* === Confirm Submit Modal === */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: '#00000066' }}
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="flex flex-col items-center justify-center gap-4"
            style={{ width: 350, minHeight: 200, backgroundColor: '#fff', borderRadius: 16, padding: '32px 45px' }}
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-center" style={{ color: '#df6d0a', fontSize: 16 }}>确认提交吗？</h3>
            <p className="text-center" style={{ color: '#bdbdbd', fontSize: 14 }}>* 提交后将无法二次修改，如有特殊情况请联系管理员</p>
            <div className="flex items-center gap-8 mt-2">
              <button
                onClick={async () => { setShowConfirmModal(false); await handleRegSubmit(); }}
                className="cursor-pointer"
                style={{ backgroundColor: '#df6d0a', color: '#fff', fontSize: 14, fontWeight: 700, padding: '8px 43px', borderRadius: 4, border: 'none', whiteSpace: 'nowrap', minWidth: 100 }}
              >
                确认
              </button>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="cursor-pointer"
                style={{ backgroundColor: '#df6d0a33', color: '#df6d0a', fontSize: 14, fontWeight: 700, padding: '8px 43px', borderRadius: 4, border: 'none', whiteSpace: 'nowrap', minWidth: 100 }}
              >
                返回
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === Ticket QR Modal === */}
      {showTicketQrModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: '#00000066' }}
          onClick={() => setShowTicketQrModal(false)}
        >
          <div
            className="relative flex flex-col items-center"
            style={{ width: 560, maxWidth: 'calc(100vw - 32px)', minHeight: 560, backgroundColor: '#fff', borderRadius: 24, padding: '44px 32px 36px' }}
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => setShowTicketQrModal(false)}
              className="cursor-pointer absolute"
              style={{ top: 18, right: 18, background: 'none', border: 'none', padding: 0 }}
            >
              <X style={{ width: 32, height: 32, color: '#bdbdbd' }} />
            </button>
            <h3 className="font-bold text-center" style={{ color: '#df6d0a', fontSize: 34, lineHeight: 1 }}>
              {selectedTicket?.eventName || '2026 接触季'}
            </h3>
            <div className="mt-6 flex items-center justify-center" style={{ width: 280, height: 280 }}>
              {loadingTicketQr ? (
                <div className="w-full h-full animate-pulse rounded-md" style={{ backgroundColor: '#f3f3f3' }} />
              ) : (
                <img
                  src={ticketQrUrl || buildFallbackQrUrl(selectedTicket?.qrCodePayload || selectedTicket?.id || 'LIFURRY')}
                  alt="票据二维码"
                  className="w-full h-full object-contain"
                  draggable={false}
                />
              )}
            </div>
            <p className="mt-8 text-center" style={{ color: '#bdbdbd', fontSize: 24, lineHeight: 1.2 }}>
              *请向工作人员出示二维码
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileView;
