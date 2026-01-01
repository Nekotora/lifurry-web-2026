import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Ticket, FileText, Edit3, Store, Megaphone, Palette, Heart, Sparkles, Image as ImageIcon } from 'lucide-react';
import { ViewState } from '../types';
import { Translations } from '../i18n';

interface ProfileViewProps {
  t: Translations;
  user: { name: string; race: string; bio: string };
  setUser: (user: { name: string; race: string; bio: string }) => void;
  setView: (v: ViewState) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ t, user, setUser, setView }) => {
  const [activeTab, setActiveTab] = useState<'id' | 'tickets' | 'apps'>('id');
  const [isEditing, setIsEditing] = useState(false);
  const [tempUser, setTempUser] = useState(user);

  const tabs = [
    { id: 'id' as const, icon: User, label: t.profile.tabs.id },
    { id: 'tickets' as const, icon: Ticket, label: t.profile.tabs.tickets },
    { id: 'apps' as const, icon: FileText, label: t.profile.tabs.apps },
  ];

  const handleSave = () => {
    setUser(tempUser);
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 pt-32 pb-32 min-h-screen">
      <h1 className="text-5xl md:text-7xl font-heading font-black text-emerald-950 mb-12">{t.profile.title}</h1>

      <div className="flex gap-4 mb-12 overflow-x-auto pb-4 scrollbar-none">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold tracking-wider transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-emerald-900 text-white shadow-lg' 
                : 'bg-white/50 text-emerald-900/50 hover:bg-emerald-100'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white/80 backdrop-blur-xl rounded-[3rem] p-8 md:p-12 border border-emerald-50 shadow-2xl shadow-emerald-900/5 min-h-[500px]">
        {activeTab === 'id' && (
          <div className="flex flex-col md:flex-row gap-12 items-center md:items-start">
             <div className="relative group">
                <div className="w-48 h-48 md:w-64 md:h-64 rounded-[2rem] overflow-hidden border-8 border-white shadow-xl bg-emerald-100">
                   <div className="w-full h-full flex items-center justify-center bg-emerald-200 text-emerald-900/20">
                      <User className="w-20 h-20" />
                   </div>
                </div>
                {isEditing && (
                  <button className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity rounded-[1.5rem] m-2">
                    <ImageIcon className="w-8 h-8" />
                  </button>
                )}
             </div>

             <div className="flex-1 w-full space-y-8">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-900/40">{t.profile.card.nameLabel}</label>
                   {isEditing ? (
                     <input 
                       value={tempUser.name} 
                       onChange={e => setTempUser({...tempUser, name: e.target.value})}
                       className="w-full text-3xl font-bold bg-emerald-50 px-4 py-2 rounded-xl text-emerald-950 outline-none focus:ring-2 ring-orange-200"
                     />
                   ) : (
                     <div className="text-4xl font-black text-emerald-950 font-heading">{user.name}</div>
                   )}
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-900/40">{t.profile.card.raceLabel}</label>
                   {isEditing ? (
                     <input 
                       value={tempUser.race} 
                       onChange={e => setTempUser({...tempUser, race: e.target.value})}
                       className="w-full text-xl font-bold bg-emerald-50 px-4 py-2 rounded-xl text-emerald-950 outline-none focus:ring-2 ring-orange-200"
                     />
                   ) : (
                     <div className="text-xl font-bold text-emerald-800 tracking-widest">{user.race}</div>
                   )}
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-900/40">{t.profile.card.bioLabel}</label>
                   {isEditing ? (
                     <textarea 
                       value={tempUser.bio} 
                       onChange={e => setTempUser({...tempUser, bio: e.target.value})}
                       className="w-full text-base bg-emerald-50 px-4 py-2 rounded-xl text-emerald-950 outline-none focus:ring-2 ring-orange-200 h-32 resize-none"
                     />
                   ) : (
                     <div className="text-lg text-emerald-900/70 font-zh italic border-l-4 border-orange-200 pl-4 py-2">{user.bio}</div>
                   )}
                </div>

                <div className="pt-4">
                  {isEditing ? (
                    <button onClick={handleSave} className="bg-orange-500 text-white px-8 py-3 rounded-full font-bold tracking-widest shadow-lg hover:bg-orange-600 transition-colors">
                      {t.profile.card.save}
                    </button>
                  ) : (
                    <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 text-emerald-900/50 hover:text-emerald-900 font-bold tracking-widest text-sm uppercase">
                      <Edit3 className="w-4 h-4" /> {t.profile.card.edit}
                    </button>
                  )}
                </div>
             </div>
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-emerald-900/30 gap-4">
             <Ticket className="w-16 h-16 opacity-50" />
             <p className="font-zh text-lg">{t.profile.tickets.empty}</p>
             <button className="text-orange-500 underline text-sm tracking-widest font-bold uppercase hover:text-orange-600">
               {t.profile.tickets.history}
             </button>
          </div>
        )}

        {activeTab === 'apps' && (
          <div className="grid gap-6">
             {[
               { id: 'market', icon: Store },
               { id: 'kol', icon: Megaphone },
               { id: 'creator', icon: Palette },
               { id: 'volunteer', icon: Heart }
             ].map(app => (
               <div key={app.id} className="flex items-center justify-between p-6 bg-emerald-50/50 rounded-3xl border border-emerald-100 hover:border-orange-200 transition-colors">
                  <div className="flex items-center gap-6">
                     <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm text-emerald-800">
                        <app.icon className="w-8 h-8" />
                     </div>
                     <div>
                        <h3 className="text-xl font-bold text-emerald-950 mb-1">{t.profile.apps[app.id as keyof typeof t.profile.apps] && typeof t.profile.apps[app.id as keyof typeof t.profile.apps] === 'object' && 'title' in (t.profile.apps[app.id as keyof typeof t.profile.apps] as object) ? (t.profile.apps[app.id as keyof typeof t.profile.apps] as { title: string }).title : ''}</h3>
                        <p className="text-sm text-emerald-900/50 font-zh">{t.profile.apps[app.id as keyof typeof t.profile.apps] && typeof t.profile.apps[app.id as keyof typeof t.profile.apps] === 'object' && 'desc' in (t.profile.apps[app.id as keyof typeof t.profile.apps] as object) ? (t.profile.apps[app.id as keyof typeof t.profile.apps] as { desc: string }).desc : ''}</p>
                     </div>
                  </div>
                  <button className="px-6 py-2 bg-emerald-200/50 text-emerald-900 font-bold rounded-full text-xs uppercase tracking-widest hover:bg-emerald-900 hover:text-white transition-colors">
                    {t.profile.apps.apply}
                  </button>
               </div>
             ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeTab === 'id' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ delay: 0.2 }}
            className="mt-8 p-6 rounded-3xl bg-orange-50/80 border border-orange-100 flex gap-4 items-start"
          >
            <div className="p-2 bg-orange-100 rounded-full text-orange-500 mt-1">
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-sm md:text-base text-orange-900/80 font-zh leading-relaxed pt-1">
              {t.profile.notice.pre}
              <button 
                onClick={() => setView('tickets')}
                className="mx-1 font-bold underline decoration-2 underline-offset-4 decoration-orange-300 hover:text-orange-600 hover:decoration-orange-500 transition-all cursor-pointer"
              >
                {t.profile.notice.link}
              </button>
              {t.profile.notice.post}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProfileView;

