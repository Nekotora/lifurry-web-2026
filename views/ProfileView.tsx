import React, { useState } from 'react';
import { User, Ticket, FileText, Store, Megaphone, Brush, HeartHandshake, CreditCard, Camera } from 'lucide-react';
import { ViewState } from '../types';
import { Translations } from '../i18n';

interface ProfileViewProps {
  t: Translations;
  user: { uid: string; name: string; race: string; bio: string; qq: string; email: string };
  setUser: (user: { name: string; race: string; bio: string; qq: string; email: string }) => void;
  setView: (v: ViewState) => void;
}

const MOCK_USER = {
  uid: '114514',
  name: '喵喵亲亲超可爱',
  race: 'Raccoon',
  bio: '在狸想城寻找属于自己的故事',
  qq: '1234567890',
  email: 'meow@lifurry.com',
};

/* Mock: 身份证卡片 */
const MOCK_ID_CARDS = [
  { id: '1', title: '接触季', subtitle: '2026', badge: '可定制', badgeColor: '#df6d0a', image: '/images/card-contact-season.jpg' },
  { id: '2', title: '接触季', subtitle: '2026', badge: '制作中', badgeColor: '#df0a43', image: '/images/card-contact-season2.jpg' },
  { id: '3', title: '接触季', subtitle: '2026', badge: null, badgeColor: '', image: '/images/card-other.jpg' },
  { id: '4', title: '其他活动', subtitle: '2025', badge: null, badgeColor: '', image: '' },
  { id: '5', title: '其他活动', subtitle: 'LIFURRY', badge: null, badgeColor: '', image: '' },
];

/* Mock: 票夹 */
const MOCK_TICKETS = [
  { id: 't1', name: '接触季·2026 标准通行证', status: '有效', date: '2026-05-01 ~ 2026-05-04', code: 'LFC-2026-00421' },
];

const ProfileView: React.FC<ProfileViewProps> = ({ t, user, setUser, setView }) => {
  const [activeTab, setActiveTab] = useState<'info' | 'id' | 'tickets' | 'apps'>('info');
  const [debugLoggedIn, setDebugLoggedIn] = useState(false);

  const displayUser = debugLoggedIn ? MOCK_USER : user;
  const [tempUser, setTempUser] = useState(displayUser);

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

  const handleDebugToggle = () => {
    const next = !debugLoggedIn;
    setDebugLoggedIn(next);
    const nextUser = next ? MOCK_USER : user;
    setTempUser(nextUser);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] pt-24 pb-16 relative">
      {/* DEBUG: 临时登录模拟按钮 */}
      <button
        onClick={handleDebugToggle}
        style={{
          position: 'fixed',
          top: 18,
          right: 24,
          zIndex: 9999,
          padding: '8px 20px',
          backgroundColor: debugLoggedIn ? '#e53935' : '#5c5e48',
          color: '#fff',
          fontSize: 13,
          fontWeight: 700,
          borderRadius: 4,
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        }}
      >
        {debugLoggedIn ? '[ DEBUG ] 退出登录' : '[ DEBUG ] 模拟登录'}
      </button>

      <div className="flex mx-auto" style={{ maxWidth: 1200, paddingLeft: 24, paddingRight: 24 }}>

        {/* ===== Left Sidebar ===== */}
        <div className="shrink-0 bg-white" style={{ width: 249, minHeight: 659 }}>

          {/* User Info */}
          <div className="flex items-center gap-4" style={{ padding: '23px 22px' }}>
            <div
              className="shrink-0 rounded-full bg-white overflow-hidden flex items-center justify-center"
              style={{ width: 64, height: 64, border: '2px solid #f0f0f0' }}
            >
              <User className="w-8 h-8 text-gray-300" />
            </div>
            <div className="flex flex-col" style={{ gap: 4 }}>
              <span className="font-bold" style={{ fontSize: 16, color: '#212121' }}>
                {displayUser.name}
              </span>
              <span style={{ fontSize: 12, color: '#bdbdbd' }}>
                UID{displayUser.uid || '000000'}
              </span>
            </div>
          </div>

          {/* Vertical Tab Navigation */}
          <div className="flex flex-col" style={{ gap: 12, padding: '0 22px', marginTop: 20 }}>
            {sidebarTabs.map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center overflow-hidden bg-white cursor-pointer"
                  style={{
                    gap: 10,
                    paddingRight: 36,
                    border: 'none',
                    width: '100%',
                  }}
                >
                  <div
                    className="shrink-0"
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
                  <span style={{ fontSize: 16, fontWeight: 500, color: isActive ? '#df6d0a' : '#212121' }}>
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ===== Right Content Area ===== */}
        <div className="flex-1 bg-white relative" style={{ minHeight: 659, marginLeft: 15 }}>

          {/* === 个人信息 Tab === */}
          {activeTab === 'info' && (
            <div>
              {/* Avatar with hover overlay */}
              <div className="flex justify-center" style={{ marginTop: 66 }}>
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

              {/* Form Fields — labels fixed width for alignment */}
              <div
                className="flex flex-col"
                style={{ gap: 17, width: 472, marginTop: 35, marginLeft: 230 }}
              >
                {/* Nickname */}
                <div className="flex items-center" style={{ gap: 16 }}>
                  <label className="shrink-0 text-right" style={{ fontSize: 14, fontWeight: 500, color: '#212121', width: 56 }}>
                    {t.profile.infoForm.nickname}
                  </label>
                  <input
                    value={tempUser.name}
                    onChange={e => setTempUser({ ...tempUser, name: e.target.value })}
                    placeholder={t.profile.infoForm.nicknamePlaceholder}
                    className="outline-none"
                    style={{ flex: 1, padding: '8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, fontSize: 14, color: '#212121' }}
                  />
                </div>

                {/* QQ */}
                <div className="flex items-center" style={{ gap: 16 }}>
                  <label className="shrink-0 text-right" style={{ fontSize: 14, fontWeight: 500, color: '#212121', width: 56 }}>
                    {t.profile.infoForm.qq}
                  </label>
                  <input
                    value={tempUser.qq}
                    onChange={e => setTempUser({ ...tempUser, qq: e.target.value })}
                    placeholder={t.profile.infoForm.qqPlaceholder}
                    className="outline-none"
                    style={{ flex: 1, padding: '8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, fontSize: 14, color: '#212121' }}
                  />
                </div>

                {/* Email */}
                <div className="flex items-center" style={{ gap: 16 }}>
                  <label className="shrink-0 text-right" style={{ fontSize: 14, fontWeight: 500, color: '#212121', width: 56 }}>
                    {t.profile.infoForm.email}
                  </label>
                  <input
                    value={tempUser.email}
                    onChange={e => setTempUser({ ...tempUser, email: e.target.value })}
                    placeholder={t.profile.infoForm.emailPlaceholder}
                    className="outline-none"
                    style={{ flex: 1, padding: '8px 12px', backgroundColor: '#fff', border: '1px solid #f0f0f0', borderRadius: 4, fontSize: 14, color: '#212121' }}
                  />
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-center" style={{ marginTop: 40 }}>
                <button
                  onClick={handleSave}
                  className="cursor-pointer"
                  style={{ backgroundColor: '#df6d0a', color: '#fff', fontSize: 14, fontWeight: 700, padding: '8px 86px', borderRadius: 4, border: 'none' }}
                >
                  {t.profile.infoForm.save}
                </button>
              </div>
            </div>
          )}

          {/* === 狸想城身份证 Tab === */}
          {activeTab === 'id' && (
            <div style={{ padding: '38px 40px', overflow: 'hidden' }}>
              <div className="flex flex-wrap" style={{ gap: 30 }}>
                {MOCK_ID_CARDS.map(card => (
                  <div key={card.id} className="flex flex-col items-center" style={{ width: 'calc((100% - 60px) / 3)', minWidth: 0, gap: 12 }}>
                    {/* Card image */}
                    <div
                      className="relative w-full overflow-hidden"
                      style={{
                        aspectRatio: '211 / 300',
                        borderRadius: 16,
                        backgroundColor: '#f0f0f0',
                        boxShadow: '0 2px 5.25px rgba(0,0,0,0.25)',
                      }}
                    >
                      {card.image ? (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            background: `linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 50%), url(${card.image}) center/cover no-repeat`,
                            backgroundColor: '#e0e0e0',
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: '#e8e8e8' }}>
                          <CreditCard style={{ width: 48, height: 48, color: '#ccc' }} />
                        </div>
                      )}
                      {/* Badge */}
                      {card.badge && (
                        <div
                          className="absolute"
                          style={{
                            top: 10,
                            left: 10,
                            backgroundColor: card.badgeColor,
                            color: '#fff',
                            fontSize: 12,
                            fontWeight: 500,
                            padding: '0 12px',
                            borderRadius: '12px 0 12px 0',
                            lineHeight: '24px',
                          }}
                        >
                          {card.badge}
                        </div>
                      )}
                    </div>
                    {/* Card label */}
                    <div className="flex items-center" style={{ gap: 7 }}>
                      <div style={{ width: 3, height: 16, backgroundColor: '#df6d0a', borderRadius: 1 }} />
                      <span style={{ fontSize: 14, fontWeight: 500, color: '#212121' }}>{card.title}</span>
                      <span style={{ fontSize: 12, fontWeight: 500, color: '#cecece', fontFamily: 'Montserrat, sans-serif' }}>{card.subtitle}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === 我的票夹 Tab === */}
          {activeTab === 'tickets' && (
            <div style={{ padding: '38px 40px' }}>
              {MOCK_TICKETS.map(ticket => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between"
                  style={{
                    padding: '20px 24px',
                    backgroundColor: '#fff',
                    border: '1px solid #f0f0f0',
                    borderRadius: 12,
                    marginBottom: 16,
                  }}
                >
                  <div className="flex items-center" style={{ gap: 16 }}>
                    <div
                      className="flex items-center justify-center shrink-0"
                      style={{ width: 48, height: 48, backgroundColor: '#fef3e7', borderRadius: 12 }}
                    >
                      <Ticket style={{ width: 24, height: 24, color: '#df6d0a' }} />
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#212121', marginBottom: 4 }}>{ticket.name}</div>
                      <div style={{ fontSize: 12, color: '#bdbdbd' }}>{ticket.date} &middot; {ticket.code}</div>
                    </div>
                  </div>
                  <div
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
            </div>
          )}

          {/* === 申请通道 Tab === */}
          {activeTab === 'apps' && (
            <div style={{ padding: '38px 40px' }}>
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
                    className="flex items-center justify-between"
                    style={{
                      padding: '20px 24px',
                      backgroundColor: '#fff',
                      border: '1px solid #f0f0f0',
                      borderRadius: 12,
                      marginBottom: 16,
                    }}
                  >
                    <div className="flex items-center" style={{ gap: 16 }}>
                      <div className="flex items-center justify-center shrink-0">
                        <app.icon style={{ width: 24, height: 24, color: '#212121' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: '#df6d0a', marginBottom: 4 }}>{title}</div>
                        <div style={{ fontSize: 12, color: '#212121' }}>{desc}</div>
                      </div>
                    </div>
                    <button
                      className="shrink-0 cursor-pointer"
                      style={{ padding: '8px 24px', backgroundColor: '#df6d0a', color: '#fff', fontWeight: 700, fontSize: 13, borderRadius: 4, border: 'none' }}
                    >
                      {t.profile.apps.apply}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
