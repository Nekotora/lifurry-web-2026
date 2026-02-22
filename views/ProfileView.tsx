import React, { useState, useRef, useCallback } from 'react';
import { User, Ticket, FileText, Store, Megaphone, Brush, HeartHandshake, CreditCard, Camera, X } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { ViewState } from '../types';
import { Translations } from '../i18n';
import { userApi, uploadApi } from '../services/api';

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

/* 通行证卡片模板 */
const CARD_TEMPLATES = [
  { id: 'tpl-1', image: '/images/tongxingcard 1.png', label: '通行证' },
];

/* Mock: 票夹 */
const MOCK_TICKETS = [
  { id: 't1', name: '接触季·2026 标准通行证', status: '有效', date: '2026-05-01 ~ 2026-05-04', code: 'LFC-2026-00421' },
];

const ProfileView: React.FC<ProfileViewProps> = ({ t, user, setUser, setView }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'id' | 'tickets' | 'apps'>('info');
  const initialUserRef = useRef(user);
  const [tempUser, setTempUser] = useState(initialUserRef.current);
  // 居民登记表单
  const [regName, setRegName] = useState(user.name || '');
  const [regRace, setRegRace] = useState(user.race || '');
  const [regBio, setRegBio] = useState(user.bio || '');
  const [regAvatar, setRegAvatar] = useState(user.avatar || '');
  const [regSaving, setRegSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(CARD_TEMPLATES[0].id);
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
      const file = new File([blob], 'avatar.png', { type: 'image/png' });
      const result = await uploadApi.uploadFile(file, '头像', 'avatar');
      if (result.success && result.data) {
        setRegAvatar(result.data.url);
      }
    } catch (err) {
      console.error('头像上传失败:', err);
    } finally {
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

  return (
    <div className="min-h-screen bg-[#fdfdf9] pt-24 pb-16 relative">
      <div className="flex flex-col md:flex-row mx-auto px-4 sm:px-6 md:px-6" style={{ maxWidth: 1200 }}>

        {/* ===== Left Sidebar - horizontal tabs on mobile, vertical on desktop ===== */}
        <div className="shrink-0 bg-white md:w-[249px] md:min-h-[659px]">

          {/* User Info */}
          <div className="flex items-center gap-4 p-5 md:p-[23px_22px]">
            <div
              className="shrink-0 rounded-full bg-white overflow-hidden flex items-center justify-center"
              style={{ width: 64, height: 64, border: '2px solid #f0f0f0' }}
            >
              <User className="w-8 h-8 text-gray-300" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-bold text-base" style={{ color: '#212121' }}>
                {user.name}
              </span>
              <span className="text-xs" style={{ color: '#bdbdbd' }}>
                UID{user.uid || '000000'}
              </span>
            </div>
          </div>

          {/* Tab Navigation - horizontal scroll on mobile, vertical on desktop */}
          <div className="flex md:flex-col gap-0 md:gap-3 overflow-x-auto md:overflow-x-visible px-4 md:px-[22px] md:mt-5 pb-2 md:pb-0 hide-scrollbar">
            {sidebarTabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center bg-white cursor-pointer whitespace-nowrap border-none"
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

        {/* ===== Right Content Area ===== */}
        <div className="flex-1 bg-white relative min-h-[400px] md:min-h-[659px] mt-3 md:mt-0 md:ml-[15px]">

          {/* === 个人信息 Tab === */}
          <div style={{ display: activeTab === 'info' ? 'block' : 'none' }}>
              {/* Avatar with hover overlay */}
              <div className="flex justify-center mt-10 md:mt-[66px]">
                <div
                  className="group relative rounded-full bg-white overflow-hidden flex items-center justify-center cursor-pointer"
                  style={{ width: 100, height: 100, border: '2px solid #f0f0f0' }}
                >
                  <User className="w-12 h-12 text-gray-300" />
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
                className="flex flex-col gap-4 w-full max-w-[472px] mx-auto mt-6 md:mt-[35px] px-4 md:px-0"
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

          {/* === 狸想城身份证 - 居民登记 Tab === */}
          <div style={{ display: activeTab === 'id' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px] overflow-hidden">
            <div className="flex flex-col md:flex-row gap-8 md:gap-12">
              {/* Left: 表单区域 */}
              <div className="flex-1 min-w-0">
                {/* 标题区域 */}
                <div className="relative mb-6">
                  {/* 装饰点阵 */}
                  <div className="absolute right-0 top-0 opacity-50 hidden md:grid grid-cols-11 gap-[2px]" style={{ width: 108 }}>
                    {Array.from({ length: 33 }).map((_, i) => (
                      <div key={i} className="w-2 h-2 rounded-sm" style={{ backgroundColor: '#bdbdbd80' }} />
                    ))}
                  </div>
                  <h2
                    className="text-3xl md:text-[40px] font-normal leading-none"
                    style={{ color: '#df6d0a', fontFamily: 'NanoByongGyeHei, sans-serif' }}
                  >
                    居民登记
                  </h2>
                </div>

                {/* 活动标签 */}
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-[3px] h-5 bg-[#df6d0a] rounded-sm" />
                  <span className="text-sm font-medium" style={{ color: '#212121' }}>接触季</span>
                  <span className="text-xs font-medium" style={{ color: '#cecece', fontFamily: 'Montserrat, sans-serif' }}>2026</span>
                </div>

                {/* 头像上传 */}
                <div className="flex items-center justify-center gap-4 mb-6">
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
                      <div className="w-full h-full flex items-center justify-center">
                        <span
                          className="text-base"
                          style={{
                            color: '#f0f0f0',
                            fontFamily: 'NanoByongGyeHei, sans-serif',
                            transform: 'rotate(6deg)',
                          }}
                        >
                          上传照片
                        </span>
                      </div>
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
                    <input
                      value={regName}
                      onChange={e => setRegName(e.target.value)}
                      placeholder="请输入你的角色名/昵称"
                      maxLength={12}
                      className="outline-none flex-1 text-sm"
                      style={{ padding: '8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                    />
                    <span className="text-xs shrink-0" style={{ color: '#bdbdbd' }}>{regName.length}/12</span>
                  </div>

                  {/* 种族 */}
                  <div className="flex items-center gap-4">
                    <label className="shrink-0 text-sm font-medium w-16 text-right" style={{ color: '#212121' }}>
                      种族
                    </label>
                    <input
                      value={regRace}
                      onChange={e => setRegRace(e.target.value)}
                      placeholder="如：狐狸、猫、狼等"
                      className="outline-none flex-1 text-sm"
                      style={{ padding: '8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                    />
                  </div>

                  {/* 个性签名 */}
                  <div className="flex items-center gap-4">
                    <label className="shrink-0 text-sm font-medium w-16 text-right" style={{ color: '#212121' }}>
                      个性签名
                    </label>
                    <input
                      value={regBio}
                      onChange={e => setRegBio(e.target.value)}
                      placeholder="写一句话介绍自己"
                      className="outline-none flex-1 text-sm"
                      style={{ padding: '8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, color: '#212121' }}
                    />
                  </div>
                </div>

                {/* 完成按钮 */}
                <div className="mt-8">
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
                      marginLeft: 80,
                    }}
                  >
                    {regSaving ? '保存中...' : '完成'}
                  </button>
                </div>
              </div>

              {/* Right: 预览区域 */}
              <div className="flex flex-col items-center gap-3 shrink-0">
                {/* 卡片预览 */}
                <div
                  className="overflow-hidden"
                  style={{
                    width: 251,
                    height: 357,
                    borderRadius: 16,
                    boxShadow: '0 2px 5.25px rgba(0,0,0,0.25)',
                    backgroundColor: '#fff',
                  }}
                >
                  <img
                    src={CARD_TEMPLATES.find(t => t.id === selectedTemplate)?.image || CARD_TEMPLATES[0].image}
                    alt="通行证预览"
                    className="w-full h-full object-cover"
                  />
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
                        border: selectedTemplate === tpl.id ? '2px solid #df6d0a' : '2px solid transparent',
                        backgroundColor: '#efefef',
                        padding: 0,
                      }}
                    >
                      <img src={tpl.image} alt={tpl.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* === 我的票夹 Tab === */}
          <div style={{ display: activeTab === 'tickets' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
              {MOCK_TICKETS.length > 0 ? (
                <>
                  {MOCK_TICKETS.map(ticket => (
                    <div
                      key={ticket.id}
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
                        <div
                          className="flex items-center justify-center shrink-0"
                          style={{ width: 48, height: 48, backgroundColor: '#fef3e7', borderRadius: 12 }}
                        >
                          <Ticket style={{ width: 24, height: 24, color: '#df6d0a' }} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm sm:text-[15px] font-bold truncate" style={{ color: '#212121', marginBottom: 4 }}>{ticket.name}</div>
                          <div className="text-xs truncate" style={{ color: '#bdbdbd' }}>{ticket.date} &middot; {ticket.code}</div>
                        </div>
                      </div>
                      <div
                        className="self-start sm:self-auto shrink-0"
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#df6d0a',
                          backgroundColor: '#fef3e7',
                          padding: '4px 14px',
                          borderRadius: 4,
                        }}
                      >
                        {ticket.status}
                      </div>
                    </div>
                  ))}
                  <button
                    className="cursor-pointer"
                    style={{ color: '#df6d0a', background: 'none', border: 'none', fontSize: 13, fontWeight: 700, letterSpacing: 1, textDecoration: 'underline', marginTop: 8 }}
                  >
                    {t.profile.tickets.history}
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-8">
                  <div
                    className="w-full max-w-[320px] rounded-2xl overflow-hidden shadow-md"
                    style={{ aspectRatio: '211 / 300' }}
                  >
                    <img
                      src="/images/身份证背景.png"
                      alt="票夹背景"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="mt-4 text-sm" style={{ color: '#bdbdbd' }}>暂无票券</p>
                </div>
              )}
          </div>

          {/* === 申请通道 Tab === */}
          <div style={{ display: activeTab === 'apps' ? 'block' : 'none' }} className="p-4 sm:p-6 md:p-[38px_40px]">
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
    </div>
  );
};

export default ProfileView;
