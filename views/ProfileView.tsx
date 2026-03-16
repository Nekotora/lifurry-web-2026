import React, { useState, useRef, useCallback, useEffect } from 'react';
import { User, Ticket, FileText, Store, Megaphone, Brush, HeartHandshake, CreditCard, Camera, X, Upload, Plus } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { ViewState } from '../types';
import { Translations } from '../i18n';
import { userApi, ticketApi, badgeApi, proxyAvatarUrl, type WalletTicket, type Badge } from '../services/api';

/** 从裁剪区域生成裁剪后的图片 Blob */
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

/* 身份证卡片模板 */
const CARD_TEMPLATES = [
  { id: 'vertical', image: '/sucai/id_card_vertical_bg.png', thumb: '/sucai/id_selector_vertical.png', label: '居民登记' },
  { id: 'horizontal', image: '/sucai/id_card_horizontal_bg.png', thumb: '/sucai/HENGWEIXUAN.png', label: '身份证' },
];

/* Mock: 票夹（接口不可用时兜底） */
const MOCK_WALLET_TICKETS: WalletTicket[] = [
  {
    id: 't1',
    eventName: '2026 接触季',
    verified: false,
    qrCodePayload: 'LIFURRY-TICKET-T1',
  },
];

const PROFILE_CONTENT_MAX_WIDTH = 820;

// 过滤占位邮箱（@lifurry.local 是系统生成的假邮箱）
function filterEmail(email: string | undefined): string {
  if (!email || email.endsWith('@lifurry.local')) return '';
  return email;
}

const ProfileView: React.FC<ProfileViewProps> = ({ t, user, setUser, setView }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'id' | 'tickets' | 'apps' | 'badges'>('info');
  const cleanUser = { ...user, email: filterEmail(user.email) };
  const initialUserRef = useRef(cleanUser);
  const [tempUser, setTempUser] = useState(initialUserRef.current);
  // 居民登记表单
  const [regName, setRegName] = useState('');
  const [regRace, setRegRace] = useState('');
  const [regBio, setRegBio] = useState('');
  const [regAvatar, setRegAvatar] = useState('');
  const [regSaving, setRegSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(CARD_TEMPLATES[0].id);
  const [walletTickets, setWalletTickets] = useState<WalletTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [showTicketQrModal, setShowTicketQrModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<WalletTicket | null>(null);
  const [ticketQrUrl, setTicketQrUrl] = useState('');
  const [loadingTicketQr, setLoadingTicketQr] = useState(false);
  const [badgeImages, setBadgeImages] = useState<Badge[]>([]);
  const [loadingBadges, setLoadingBadges] = useState(false);
  const [badgeMode, setBadgeMode] = useState<'list' | 'register'>('list');
  const [badgeRegImage, setBadgeRegImage] = useState('');
  const [badgeRegName, setBadgeRegName] = useState('');
  const badgeInputRef = useRef<HTMLInputElement>(null);
  const mobileTabsRef = useRef<HTMLDivElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  // 图片裁剪
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState('');
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{ x: number; y: number; width: number; height: number } | null>(null);

  const onCropComplete = useCallback((_: any, croppedPixels: { x: number; y: number; width: number; height: number }) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const sidebarTabs = [
    { id: 'info' as const, icon: User, label: t.profile.tabs.info },
    { id: 'id' as const, icon: CreditCard, label: t.profile.tabs.id },
    { id: 'tickets' as const, icon: Ticket, label: t.profile.tabs.tickets },
    { id: 'apps' as const, icon: FileText, label: t.profile.tabs.apps },
    { id: 'badges' as const, icon: Upload, label: t.profile.tabs.badges },
  ];

  const handleSave = () => {
    const { uid, ...rest } = tempUser;
    setUser(rest);
  };

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCropImageSrc(reader.result as string);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    // 清空 input 以便重复选择同一文件
    e.target.value = '';
  };

  const handleCropConfirm = async () => {
    if (!croppedAreaPixels) return;
    try {
      const blob = await getCroppedBlob(cropImageSrc, croppedAreaPixels);
      // 本地预览：转成 dataURL，不上传服务器
      const reader = new FileReader();
      reader.onload = () => {
        setRegAvatar(reader.result as string);
        setCropModalOpen(false);
      };
      reader.onerror = () => {
        console.error('头像处理失败');
        setCropModalOpen(false);
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      console.error('头像处理失败:', err);
      setCropModalOpen(false);
    }
  };

  const handleRegSubmit = async () => {
    setRegSaving(true);
    try {
      const result = await userApi.updateProfile({
        name: regName,
        race: regRace,
        bio: regBio,
        avatar: regAvatar || undefined,
      });
      if (result.success) {
        setUser({ ...user, name: regName, race: regRace, bio: regBio, avatar: regAvatar });
      }
    } catch (err) {
      console.error('保存失败:', err);
    } finally {
      setRegSaving(false);
    }
  };

  const buildFallbackQrUrl = (payload: string) =>
    `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(payload)}`;

  useEffect(() => {
    if (activeTab !== 'tickets') return;
    let cancelled = false;

    const loadTickets = async () => {
      setLoadingTickets(true);
      // 票夹接口尚未上线，显示空状态
      if (!cancelled) {
        setWalletTickets([]);
        setLoadingTickets(false);
      }
    };

    loadTickets();

    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  // 加载兽牌列表
  useEffect(() => {
    if (activeTab !== 'badges') return;
    let cancelled = false;
    const loadBadges = async () => {
      setLoadingBadges(true);
      try {
        const result = await badgeApi.getMyBadges();
        if (!cancelled && result.success) {
          setBadgeImages(result.data);
        }
      } catch {
        // API 未上线，保持当前状态
      } finally {
        if (!cancelled) setLoadingBadges(false);
      }
    };
    loadBadges();
    return () => { cancelled = true; };
  }, [activeTab]);

  const handleOpenTicketQr = async (ticket: WalletTicket) => {
    setSelectedTicket(ticket);
    setTicketQrUrl(ticket.qrCodeUrl || '');
    setShowTicketQrModal(true);
    setLoadingTicketQr(true);

    try {
      const result = await ticketApi.getTicketQrCode(ticket.id);
      if (result.success && result.data?.qrCodeUrl) {
        setTicketQrUrl(result.data.qrCodeUrl);
        return;
      }
    } catch {
      // ignore and fallback below
    } finally {
      setLoadingTicketQr(false);
    }

    const fallbackPayload = ticket.qrCodePayload || ticket.id;
    setTicketQrUrl(buildFallbackQrUrl(fallbackPayload));
  };

  const scrollMobileTabs = (direction: 'left' | 'right') => {
    if (!mobileTabsRef.current) return;
    mobileTabsRef.current.scrollBy({
      left: direction === 'left' ? -180 : 180,
      behavior: 'smooth',
    });
  };

  return (
    <div className="h-screen w-full bg-[#fdfdf9] pt-24 relative overflow-hidden flex flex-col">
      <div className="w-full flex flex-col md:flex-row mx-auto px-4 sm:px-6 md:px-6 flex-1 min-h-0 pb-4" style={{ maxWidth: 1200 }}>

        {/* ===== Left Sidebar - horizontal tabs on mobile, vertical on desktop ===== */}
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

          {/* Tab Navigation - horizontal scroll on mobile, vertical on desktop */}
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
                  {/* Active indicator - bottom on mobile, left on desktop */}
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
                  {/* Mobile bottom indicator */}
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

          {/* === 个人信息 Tab === */}
          <div style={{ display: activeTab === 'info' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
            <div className="w-full mx-auto" style={{ maxWidth: PROFILE_CONTENT_MAX_WIDTH }}>
              {/* Avatar with hover overlay */}
              <div className="flex justify-center mt-4 md:mt-8">
                <div
                  className="group relative rounded-full bg-white overflow-hidden flex items-center justify-center cursor-pointer"
                  style={{ width: 100, height: 100, border: '2px solid #f0f0f0' }}
                >
                  {user.avatar ? (
                    <img src={proxyAvatarUrl(user.avatar)} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-gray-300" />
                  )}
                  {/* Hover overlay */}
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
                  >
                    <Camera style={{ width: 20, height: 20, color: '#fff' }} />
                    <span style={{ fontSize: 11, color: '#fff', marginTop: 4 }}>{t.profile.card.upload}</span>
                  </div>
                </div>
              </div>

              {/* Form Fields — responsive layout */}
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
                  className="cursor-pointer"
                  style={{ backgroundColor: '#df6d0a', color: '#fff', fontSize: 14, fontWeight: 700, padding: '8px 86px', borderRadius: 4, border: 'none' }}
                >
                  {t.profile.infoForm.save}
                </button>
              </div>
            </div>
          </div>

          {/* === 狸想城身份证 - 居民登记 Tab === */}
          <div style={{ display: activeTab === 'id' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
            <div className="w-full mx-auto flex flex-col gap-8 xl:flex-row xl:items-start xl:gap-10" style={{ maxWidth: PROFILE_CONTENT_MAX_WIDTH }}>
              {/* Left: 表单区域 */}
              <div className="w-full max-w-[360px] min-w-0 xl:flex-none">
                {/* 标题区域 */}
                <div className="relative mb-6">
                  {/* 活动标签（放在“居民登记”上方） */}
                  <div className="flex items-center gap-2 mb-3" style={{ marginLeft: 0, marginRight: 0 }}>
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

                  {/* 装饰点阵 */}
                  <div
                    className="opacity-50 hidden md:grid grid-cols-11 gap-[2px]"
                    style={{ width: 108, height: 26, marginTop: 9, marginBottom: 9, marginLeft: -21, marginRight: -21 }}
                  >
                    {Array.from({ length: 33 })
                      .map((_, i) => (
                        <div
                          key={i}
                          className="w-2 h-2 rounded-sm"
                          style={{
                            backgroundColor: '#bdbdbd80',
                            visibility: [8, 9, 10, 21].includes(i) ? 'hidden' : 'visible',
                          }}
                        />
                      ))}
                  </div>
                  </div>
                </div>

                {/* 头像上传 */}
                <div className="flex items-center justify-center gap-4 mb-6 max-w-[420px] ml-20">
                  <div
                    className="relative shrink-0 overflow-hidden cursor-pointer group"
                    style={{
                      width: 96,
                      height: 96,
                      borderRadius: 8,
                      backgroundColor: '#fafafa',
                      border: '1px solid #cecece',
                    }}
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    {regAvatar ? (
                      <img src={regAvatar} alt="头像" className="w-full h-full object-cover" />
                    ) : (
                      <img src="/sucai/id_upload_placeholder.png" alt="上传照片" className="w-full h-full object-cover" />
                    )}
                    <div
                      className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}
                    >
                      <Camera className="w-6 h-6 text-white" />
                    </div>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarSelect}
                    />
                  </div>
                </div>

                {/* 表单字段 */}
                <div className="flex flex-col gap-4 max-w-[420px]">
                  {/* 姓名 */}
                  <div className="flex items-center gap-4">
                    <label className="shrink-0 text-sm font-medium w-16 text-right" style={{ color: '#212121' }}>
                      姓名
                    </label>
                    <div className="relative flex-1">
                      <input
                        value={regName}
                        onChange={e => setRegName(e.target.value)}
                        placeholder=""
                        maxLength={6}
                        className="outline-none w-full text-sm"
                        style={{ padding: '8px 44px 8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                      />
                      <span
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs"
                        style={{ color: '#bdbdbd' }}
                      >
                        {regName.length}/6
                      </span>
                    </div>
                  </div>

                  {/* 种族 */}
                  <div className="flex items-center gap-4">
                    <label className="shrink-0 text-sm font-medium w-16 text-right" style={{ color: '#212121' }}>
                      种族
                    </label>
                    <div className="relative flex-1">
                      <input
                        value={regRace}
                        onChange={e => setRegRace(e.target.value)}
                        placeholder=""
                        maxLength={2}
                        className="outline-none w-full text-sm"
                        style={{ padding: '8px 44px 8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                      />
                      <span
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs"
                        style={{ color: '#bdbdbd' }}
                      >
                        {regRace.length}/2
                      </span>
                    </div>
                  </div>

                  {/* 个人简介 */}
                  <div className="flex items-start gap-4">
                    <label className="shrink-0 text-sm font-medium w-16 text-right pt-2" style={{ color: '#212121' }}>
                      个人简介
                    </label>
                    <div className="relative flex-1">
                      <textarea
                        value={regBio}
                        onChange={e => setRegBio(e.target.value)}
                        placeholder=""
                        maxLength={78}
                        rows={3}
                        className="outline-none w-full text-sm resize-none"
                        style={{ padding: '8px 56px 8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                      />
                      <span
                        className="pointer-events-none absolute right-3 top-2 text-xs"
                        style={{ color: '#bdbdbd' }}
                      >
                        {regBio.length}/78
                      </span>
                    </div>
                  </div>
                </div>

                {/* 完成按钮 */}
                <div className="mt-8 max-w-[420px] ml-20 flex justify-center">
                  <button
                    onClick={() => setShowConfirmModal(true)}
                    disabled={regSaving}
                    className="cursor-pointer disabled:opacity-60"
                    style={{
                      backgroundColor: '#df6d0a',
                      color: '#fff',
                      fontSize: 14,
                      fontWeight: 700,
                      padding: '8px 86px',
                      borderRadius: 4,
                      border: 'none',
                    }}
                  >
                    {regSaving ? '保存中...' : '完成'}
                  </button>
                </div>
              </div>

              {/* Right: 预览区域 */}
              <div className="flex flex-col items-center gap-3 shrink-0 w-full xl:w-[370px] xl:max-w-[370px]">
                {/* 卡片预览（底部基准对齐，保证切换按钮位置固定） */}
                <div className="w-full h-[352px] flex items-end justify-center">
                  {selectedTemplate === 'vertical' ? (
                    /* 竖版身份证 - 居民登记 */
                    <div
                      className="relative overflow-hidden"
                      style={{
                        width: 251,
                        height: Math.round(251 * 1720 / 1228),
                        borderRadius: 16,
                        boxShadow: '0 2px 5.25px rgba(0,0,0,0.25)',
                      }}
                    >
                      <img src="/sucai/id_card_vertical_bg.png" alt="身份证" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                      {/* 头像区域 (缩小到50%) */}
                      {regAvatar && (
                        <img
                          src={regAvatar}
                          alt="头像"
                          className="absolute object-cover"
                          style={{ top: 39, left: 59, width: 138, height: 138 }}
                        />
                      )}
                      {/* 姓名 - 黑色透明底居中 */}
                      <div
                        className="absolute flex items-center justify-center"
                        style={{
                          top: '62%',
                          left: '0',
                          width: '100%',
                          height: '5%',
                          marginTop: '-22px',
                          marginBottom: '-22px',
                        }}
                      >
                        <span
                          style={{
                            color: '#212121',
                            fontFamily: 'NanoByongGyeHei, sans-serif',
                            fontSize: 23,
                            fontWeight: 700,
                            letterSpacing: 2,
                            whiteSpace: 'nowrap',
                            height: 64,
                            WebkitTextStroke: '1.5px #fff',
                            paintOrder: 'stroke fill',
                          }}
                        >
                          {regName}
                        </span>
                      </div>
                      {/* NO. 编号 */}
                      <div
                        className="absolute"
                        style={{ top: 206, left: 162, marginLeft: 3, marginRight: 3, marginTop: 1, marginBottom: 1 }}
                      >
                        <span
                          style={{
                            color: '#212121',
                            fontFamily: 'NanoByongGyeHei, sans-serif',
                            fontSize: 10,
                            fontWeight: 700,
                            height: 101,
                          }}
                        >
                          NO.{(user.uid || '000000').padStart(6, '0')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* 横版身份证 */
                    <div
                      className="relative overflow-hidden"
                      style={{
                        width: 370,
                        height: Math.round(370 * 1200 / 1900),
                        borderRadius: 12,
                        boxShadow: '0 2px 5.25px rgba(0,0,0,0.25)',
                      }}
                    >
                      <img src="/sucai/id_card_horizontal_bg.png" alt="身份证" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
                      {/* 头像 (缩小到80%) */}
                      {regAvatar && (
                        <img
                          src={regAvatar}
                          alt="头像"
                          className="absolute object-cover"
                          style={{ top: 62, left: 24, width: '22.4%', height: '36.8%', borderRadius: 4 }}
                        />
                      )}
                      {/* 姓名 */}
                      <div
                        className="absolute flex items-center"
                        style={{ top: '23%', left: '51%', height: '8.5%' }}
                      >
                        <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 11, whiteSpace: 'nowrap' }}>
                          {regName || ''}
                        </span>
                      </div>
                      {/* 种族 */}
                      <div
                        className="absolute flex items-center"
                        style={{
                          top: '35%',
                          left: '51%',
                          width: 86,
                          height: 11,
                          marginLeft: 11,
                          marginRight: 11,
                          marginTop: -7,
                          marginBottom: -7,
                        }}
                      >
                        <span
                          style={{
                            color: '#212121',
                            fontFamily: 'NanoByongGyeHei, sans-serif',
                            fontSize: 10,
                            whiteSpace: 'nowrap',
                            width: 51,
                            marginLeft: -11,
                            marginRight: -11,
                            marginTop: 0,
                            marginBottom: 0,
                            paddingTop: 4,
                            paddingBottom: 4,
                            paddingLeft: 0,
                            paddingRight: 0,
                            height: 2,
                          }}
                        >
                          {regRace || ''}
                        </span>
                      </div>
                      {/* 编号 */}
                      <div
                        className="absolute flex items-center"
                        style={{
                          top: 105,
                          left: 274,
                          height: '8.5%',
                          paddingTop: 0,
                          paddingBottom: 0,
                          marginTop: -28,
                          marginBottom: -28,
                        }}
                      >
                        <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 10, whiteSpace: 'nowrap' }}>
                          {(user.uid || '000000').padStart(6, '0')}
                        </span>
                      </div>
                      {/* 个人简介 */}
                      <div
                        className="absolute overflow-hidden"
                        style={{
                          top: '49%',
                          left: '51%',
                          width: '42%',
                          height: 44,
                          paddingTop: 0,
                          paddingBottom: 0,
                          marginTop: 19,
                          marginBottom: 19,
                          marginLeft: -40,
                          marginRight: -40,
                        }}
                      >
                        <span
                          className="line-clamp-3"
                          style={{
                            color: '#212121',
                            fontFamily: 'NanoByongGyeHei, sans-serif',
                            fontSize: 8,
                            lineHeight: 1.5,
                            wordBreak: 'break-all',
                            width: 194,
                            height: 39,
                            marginTop: -4,
                            marginBottom: -4,
                          }}
                        >
                          {regBio || ''}
                        </span>
                      </div>
                      {/* NO. 编号 */}
                      <div
                        className="absolute"
                        style={{ left: 83, top: 187, marginLeft: -56, marginRight: -56 }}
                      >
                        <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 7, fontWeight: 600 }}>
                          NO.{(user.uid || '000000').padStart(6, '0')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 标签 */}
                <div className="flex items-center gap-2">
                  <div className="w-[3px] h-5 bg-[#df6d0a] rounded-sm" />
                  <span className="text-xs font-medium" style={{ color: '#212121', fontFamily: 'Montserrat, sans-serif' }}>
                    通行证
                  </span>
                </div>

                {/* 模板选择器 */}
                <div className="flex items-center gap-4 mt-4">
                  {CARD_TEMPLATES.map(tpl => (
                    <button
                      key={tpl.id}
                      onClick={() => setSelectedTemplate(tpl.id)}
                      className="overflow-hidden cursor-pointer"
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 4,
                        border: '1px solid #e5e5e5',
                        boxShadow: selectedTemplate === tpl.id ? '0 0 0 2px #df6d0a' : 'none',
                        backgroundColor: '#fff',
                        padding: 0,
                        boxSizing: 'border-box',
                      }}
                    >
                      <img src={tpl.thumb} alt={tpl.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* === 我的票夹 Tab === */}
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
                  <div className="flex flex-col items-center justify-center py-12 w-full">
                    <img
                      src="/sucai/smdmy.png"
                      alt="暂无票券"
                      className="w-64 h-auto object-contain opacity-60 mb-4"
                    />
                    <p className="text-sm text-[#bdbdbd]">暂无票券</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* === 申请通道 Tab === */}
          <div style={{ display: activeTab === 'apps' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
            <div className="w-full mx-auto" style={{ maxWidth: PROFILE_CONTENT_MAX_WIDTH }}>
              {[
                { id: 'market', icon: Store, bg: '#fef3e7' },
                { id: 'kol', icon: Megaphone, bg: '#e8f5e9' },
                { id: 'creator', icon: Brush, bg: '#fff3e0' },
                { id: 'volunteer', icon: HeartHandshake, bg: '#fce4ec' },
              ].map(app => {
                const appData = t.profile.apps[app.id as keyof typeof t.profile.apps];
                const title = appData && typeof appData === 'object' && 'title' in appData ? (appData as { title: string }).title : '';
                const desc = appData && typeof appData === 'object' && 'desc' in appData ? (appData as { desc: string }).desc : '';
                return (
                  <div
                    key={app.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                    style={{
                      padding: '16px 20px',
                      backgroundColor: '#fff',
                      border: '1px solid #f0f0f0',
                      borderRadius: 12,
                      marginBottom: 16,
                    }}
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
                    >
                      {t.profile.apps.apply}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: activeTab === 'badges' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
            <div className="w-full mx-auto" style={{ maxWidth: PROFILE_CONTENT_MAX_WIDTH }}>
              <input ref={badgeInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => setBadgeRegImage(reader.result as string);
                reader.readAsDataURL(file);
                e.target.value = '';
              }} />

              {badgeMode === 'list' ? (
                <div className="grid gap-6 sm:gap-8 justify-center" style={{ gridTemplateColumns: 'repeat(auto-fill, 251px)' }}>
                  {badgeImages.map(badge => {
                    const hasDarkOverlay = badge.status === 'producing' || badge.status === 'customizable';
                    return (
                    <div key={badge.id}>
                      <div className="relative overflow-hidden flex" style={{ width: 251, height: 357, borderRadius: 16, boxShadow: '0 2px 6px rgba(0,0,0,0.25)' }}>
                        <div className="shrink-0" style={{ width: 32, backgroundColor: '#df6d0a' }} />
                        <div className="relative flex-1 overflow-hidden" style={{ backgroundColor: '#fff' }}>
                          <img src={badge.imageUrl} alt={badge.event} className="w-full h-full object-cover" />
                          <span className="absolute top-2 right-2" style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 16, fontWeight: 400, WebkitTextStroke: '0.5px #fff', paintOrder: 'stroke fill' }}>狸想城</span>
                          {badge.status === 'customizable' && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#df6d0a', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>{t.profile.badges.customizable}</div>
                          )}
                          {badge.status === 'producing' && (
                            <div className="absolute top-2 left-2 px-2 py-0.5" style={{ backgroundColor: '#d32f2f', color: '#fff', borderRadius: 4, fontSize: 10, fontWeight: 600 }}>{t.profile.badges.producing}</div>
                          )}
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 flex items-end pl-10 pb-3" style={{
                          height: 107,
                          background: hasDarkOverlay
                            ? 'linear-gradient(to bottom, rgba(223,109,10,0) 0%, rgba(180,80,0,0.85) 60%, rgba(140,55,0,1) 100%)'
                            : 'linear-gradient(to bottom, rgba(223,109,10,0) 0%, rgba(223,109,10,1) 100%)',
                        }}>
                          <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 23, fontWeight: 700, letterSpacing: 2, whiteSpace: 'nowrap', WebkitTextStroke: '1.5px #fff', paintOrder: 'stroke fill' }}>{badge.event}</span>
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

                  <div className="cursor-pointer" onClick={() => { setBadgeMode('register'); setBadgeRegImage(''); setBadgeRegName(''); }}>
                    <div className="relative overflow-hidden flex" style={{ width: 251, height: 357, borderRadius: 16, boxShadow: '0 2px 6px rgba(0,0,0,0.12)' }}>
                      <div className="shrink-0" style={{ width: 32, backgroundColor: '#df6d0a' }} />
                      <div className="flex-1 flex items-center justify-center" style={{ backgroundColor: '#fff' }}>
                        <Plus style={{ width: 40, height: 40, color: '#ddd' }} />
                      </div>
                    </div>
                    <div className="h-[26px]" />
                  </div>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center gap-8 xl:flex-row xl:items-start xl:gap-10">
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
                        onClick={() => badgeInputRef.current?.click()}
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

                    {/* 表单字段 (和居民登记一致) */}
                    <div className="flex flex-col gap-4 max-w-[420px]">
                      <div className="flex items-center gap-4">
                        <label className="shrink-0 text-sm font-medium w-16 text-right" style={{ color: '#212121' }}>姓名</label>
                        <div className="relative flex-1">
                          <input
                            value={badgeRegName}
                            onChange={e => { if (e.target.value.length <= 12) setBadgeRegName(e.target.value); }}
                            maxLength={12}
                            className="outline-none w-full text-sm"
                            style={{ padding: '8px 44px 8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                          />
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs" style={{ color: '#bdbdbd' }}>{badgeRegName.length}/12</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 max-w-[420px] md:ml-20 flex justify-center">
                      <button
                        className="cursor-pointer w-full sm:w-auto"
                        style={{ backgroundColor: '#df6d0a', color: '#fff', fontSize: 14, fontWeight: 700, padding: '8px 86px', borderRadius: 4, border: 'none' }}
                        onClick={() => {
                          if (!badgeRegImage) { badgeInputRef.current?.click(); return; }
                          setBadgeImages(prev => [...prev, { id: `badge-${Date.now()}`, imageUrl: badgeRegImage, event: badgeRegName || user.name || '未命名', year: '2026', status: 'pending' }]);
                          setBadgeMode('list'); setBadgeRegImage(''); setBadgeRegName('');
                        }}
                      >
                        完成
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-3 shrink-0 w-full xl:w-[370px] xl:max-w-[370px]">
                    <div className="mb-1 w-full" style={{ color: '#bdbdbd', lineHeight: 1.4, fontSize: 10, paddingLeft: 20, marginRight: '-75px' }}>*预览图仅供参考，请以实物为准</div>
                    <div className="relative overflow-hidden flex" style={{ width: 251, height: 357, borderRadius: 16, boxShadow: '0 2px 5.25px rgba(0,0,0,0.25)' }}>
                      <div className="shrink-0" style={{ width: 32, backgroundColor: '#df6d0a' }} />
                      <div className="relative flex-1 overflow-hidden" style={{ backgroundColor: '#fff' }}>
                        {badgeRegImage ? <img src={badgeRegImage} alt="预览" className="w-full h-full object-cover" /> : <div className="w-full h-full" />}
                        <span className="absolute top-2 right-2" style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 16, fontWeight: 400, WebkitTextStroke: '0.5px #fff', paintOrder: 'stroke fill' }}>狸想城</span>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 flex items-end pl-10 pb-3" style={{ height: 107, background: 'linear-gradient(to bottom, rgba(223,109,10,0) 0%, rgba(223,109,10,1) 100%)' }}>
                        <span style={{ color: '#212121', fontFamily: 'NanoByongGyeHei, sans-serif', fontSize: 23, fontWeight: 700, letterSpacing: 2, whiteSpace: 'nowrap', WebkitTextStroke: '1.5px #fff', paintOrder: 'stroke fill' }}>
                          {badgeRegName || ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-[3px] h-5 bg-[#df6d0a] rounded-sm" />
                      <span className="text-xs font-medium" style={{ color: '#212121', fontFamily: 'Montserrat, sans-serif' }}>兽牌</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* === 图片裁剪弹窗 === */}
      {cropModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: '#00000066' }}
          onClick={() => setCropModalOpen(false)}
        >
          <div
            className="relative flex flex-col"
            style={{
              width: 500,
              maxWidth: 'calc(100vw - 32px)',
              backgroundColor: '#fff',
              borderRadius: 16,
              padding: 24,
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* 标题行 */}
            <div className="flex items-start justify-between mb-1">
              <div>
                <h3 className="font-bold" style={{ color: '#df6d0a', fontSize: 16 }}>
                  图片裁剪
                </h3>
                <p className="mt-1" style={{ color: '#bdbdbd', fontSize: 12 }}>
                  *确认后将上传头像
                </p>
              </div>
              <button
                onClick={() => setCropModalOpen(false)}
                className="cursor-pointer shrink-0"
                style={{ background: 'none', border: 'none', padding: 4 }}
              >
                <X style={{ width: 20, height: 20, color: '#bdbdbd' }} />
              </button>
            </div>

            {/* 裁剪区域 */}
            <div
              className="relative w-full mt-3"
              style={{ height: 300, backgroundColor: '#cecece', borderRadius: 4, overflow: 'hidden' }}
            >
              <Cropper
                image={cropImageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                minZoom={1}
                maxZoom={4}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            {/* 缩放滑块 */}
            <div className="flex items-center gap-3 mt-3">
              <button
                onClick={() => setZoom(z => Math.max(1, z - 0.2))}
                className="cursor-pointer shrink-0 flex items-center justify-center"
                style={{ width: 28, height: 28, borderRadius: 4, border: '1px solid #ddd', background: '#fff', color: '#666', fontSize: 16, fontWeight: 700 }}
              >
                −
              </button>
              <input
                type="range"
                min={1}
                max={4}
                step={0.05}
                value={zoom}
                onChange={e => setZoom(Number(e.target.value))}
                className="flex-1"
                style={{ accentColor: '#df6d0a', height: 4 }}
              />
              <button
                onClick={() => setZoom(z => Math.min(4, z + 0.2))}
                className="cursor-pointer shrink-0 flex items-center justify-center"
                style={{ width: 28, height: 28, borderRadius: 4, border: '1px solid #ddd', background: '#fff', color: '#666', fontSize: 16, fontWeight: 700 }}
              >
                +
              </button>
              <span style={{ color: '#999', fontSize: 11, minWidth: 36, textAlign: 'right' }}>
                {Math.round(zoom * 100)}%
              </span>
            </div>

            {/* 按钮 */}
            <div className="flex items-center justify-center gap-8 mt-4">
              <button
                onClick={handleCropConfirm}
                className="cursor-pointer"
                style={{
                  backgroundColor: '#df6d0a',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 700,
                  padding: '8px 43px',
                  borderRadius: 4,
                  border: 'none',
                }}
              >
                确认
              </button>
              <button
                onClick={() => setCropModalOpen(false)}
                className="cursor-pointer"
                style={{
                  backgroundColor: '#df6d0a33',
                  color: '#df6d0a',
                  fontSize: 14,
                  fontWeight: 700,
                  padding: '8px 43px',
                  borderRadius: 4,
                  border: 'none',
                }}
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 确认提交弹窗 === */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: '#00000066' }}
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="flex flex-col items-center justify-center gap-4"
            style={{
              width: 350,
              minHeight: 200,
              backgroundColor: '#fff',
              borderRadius: 16,
              padding: '32px 45px',
            }}
            onClick={e => e.stopPropagation()}
          >
            <h3
              className="text-base font-bold text-center"
              style={{ color: '#df6d0a', fontSize: 16 }}
            >
              确认提交吗？
            </h3>
            <p
              className="text-center"
              style={{ color: '#bdbdbd', fontSize: 14 }}
            >
              * 提交后将无法二次修改，如有特殊情况请联系管理员
            </p>
            <div className="flex items-center gap-8 mt-2">
              <button
                onClick={async () => {
                  setShowConfirmModal(false);
                  await handleRegSubmit();
                }}
                className="cursor-pointer"
                style={{
                  backgroundColor: '#df6d0a',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 700,
                  padding: '8px 43px',
                  borderRadius: 4,
                  border: 'none',
                }}
              >
                确认
              </button>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="cursor-pointer"
                style={{
                  backgroundColor: '#df6d0a33',
                  color: '#df6d0a',
                  fontSize: 14,
                  fontWeight: 700,
                  padding: '8px 43px',
                  borderRadius: 4,
                  border: 'none',
                }}
              >
                返回
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === 票据二维码弹窗 === */}
      {showTicketQrModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: '#00000066' }}
          onClick={() => setShowTicketQrModal(false)}
        >
          <div
            className="relative flex flex-col items-center"
            style={{
              width: 560,
              maxWidth: 'calc(100vw - 32px)',
              minHeight: 560,
              backgroundColor: '#fff',
              borderRadius: 24,
              padding: '44px 32px 36px',
            }}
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
