import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown, Lock, User, Phone, AlertCircle, Loader2, RefreshCw, QrCode } from 'lucide-react';
import { Language } from '../types';
import { Translations } from '../i18n';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: Translations;
  lang: Language;
  onLogin: (phone: string, password: string) => Promise<boolean>;
  onRegister?: (data: { phone: string; password: string; name: string }) => Promise<boolean>;
  authMode?: 'internal' | 'external';
}


const countryCodes = [
  { code: '+86', flag: '🇨🇳', name: '中国' },
  { code: '+81', flag: '🇯🇵', name: '日本' },
  { code: '+1', flag: '🇺🇸', name: '美国' },
];

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, t, lang, onLogin, onRegister, authMode = 'internal' }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showCountrySelect, setShowCountrySelect] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(countryCodes[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const countrySelectRef = useRef<HTMLDivElement>(null);
  const isExternal = authMode === 'external';

  
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');

  
  const [qrKey, setQrKey] = useState(Date.now());
  const [qrCooldown, setQrCooldown] = useState(0);
  const qrCooldownRef = useRef<NodeJS.Timeout | null>(null);

  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (countrySelectRef.current && !countrySelectRef.current.contains(event.target as Node)) {
        setShowCountrySelect(false);
      }
    };

    if (showCountrySelect) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCountrySelect]);

  
  useEffect(() => {
    return () => {
      if (qrCooldownRef.current) {
        clearInterval(qrCooldownRef.current);
      }
    };
  }, []);

  const resetForm = () => {
    setPhone('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    setError('');
    setLoading(false);
  };

  const handleClose = () => {
    resetForm();
    setMode('login');
    setShowCountrySelect(false);
    onClose();
  };

  const validatePhone = (phone: string) => {
    
    return /^\d{6,15}$/.test(phone);
  };

  const validatePassword = (password: string) => {
    if (password.length < 8) return '密码长度至少为8位';
    if (!/[a-z]/.test(password)) return '密码必须包含小写字母';
    if (!/[A-Z]/.test(password)) return '密码必须包含大写字母';
    if (!/\d/.test(password)) return '密码必须包含数字';
    return null;
  };

  const handleLogin = async () => {
    setError('');
    
    if (isExternal) {
      setLoading(true);
      try {
        await onLogin('', '');
        handleClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : '登录失败');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!phone || !password) {
      setError('请填写手机号和密码');
      return;
    }

    if (!validatePhone(phone)) {
      setError('请输入有效的手机号');
      return;
    }

    setLoading(true);
    try {
      const fullPhone = `${selectedCountry.code}${phone}`;
      await onLogin(fullPhone, password);
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setError('');

    if (isExternal) {
      if (!onRegister) {
        setError('注册功能暂不可用');
        return;
      }
      setLoading(true);
      try {
        await onRegister({ phone: '', password: '', name: '' });
        handleClose();
      } catch (err) {
        setError(err instanceof Error ? err.message : '注册失败');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!phone || !password || !name) {
      setError('请填写必填项');
      return;
    }

    if (!validatePhone(phone)) {
      setError('请输入有效的手机号');
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    if (!onRegister) {
      setError('注册功能暂不可用');
      return;
    }

    setLoading(true);
    try {
      const fullPhone = `${selectedCountry.code}${phone}`;
      await onRegister({ phone: fullPhone, password, name });
      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '注册失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshQR = () => {
    if (qrCooldown > 0) return;
    
    setQrKey(Date.now());
    setQrCooldown(10); 

    qrCooldownRef.current = setInterval(() => {
      setQrCooldown((prev) => {
        if (prev <= 1) {
          if (qrCooldownRef.current) {
            clearInterval(qrCooldownRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSelectCountry = (country: typeof countryCodes[0]) => {
    setSelectedCountry(country);
    setShowCountrySelect(false);
  };

  const getText = (cn: string, en: string, jp: string) => {
    return lang === 'cn' ? cn : lang === 'jp' ? jp : en;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-yellow-950/80 backdrop-blur-xl"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className={`w-full max-w-4xl bg-[#FFFDF5] rounded-[3rem] relative overflow-hidden shadow-2xl flex flex-col ${isExternal ? '' : 'md:flex-row'} border-[8px] border-white`}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={handleClose} className="absolute top-6 right-6 z-20 text-yellow-900/40 hover:text-orange-500 transition-colors" aria-label="Close">
              <X className="w-6 h-6" />
            </button>

            <div className={`w-full ${isExternal ? '' : 'md:w-1/2 md:border-r'} p-10 md:p-14 flex flex-col relative border-yellow-100`}>
              <div className="mb-8">
                <div className="flex gap-4 mb-6">
                  <button
                    onClick={() => { setMode('login'); setError(''); }}
                    className={`text-xl font-heading font-black uppercase tracking-tighter transition-colors ${
                      mode === 'login' ? 'text-yellow-950' : 'text-yellow-900/30 hover:text-yellow-900/50'
                    }`}
                  >
                    {getText('登录', 'Login', 'ログイン')}
                  </button>
                  <span className="text-yellow-900/20">|</span>
                  <button
                    onClick={() => { setMode('register'); setError(''); }}
                    className={`text-xl font-heading font-black uppercase tracking-tighter transition-colors ${
                      mode === 'register' ? 'text-yellow-950' : 'text-yellow-900/30 hover:text-yellow-900/50'
                    }`}
                  >
                    {getText('注册', 'Register', '登録')}
                  </button>
                </div>
                <p className="text-sm text-yellow-900/60 font-zh italic leading-relaxed">
                  {mode === 'login' 
                    ? getText('欢迎回到狸想城', 'Welcome back to Lifurry', 'リフューリーへようこそ')
                    : getText('开始你的狸想城之旅', 'Start your Lifurry journey', 'リフューリーの旅を始めよう')
                  }
                </p>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mb-4 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3"
                  >
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700">{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-4 mb-8">
                {isExternal ? (
                  <>
                    <div className="rounded-2xl border border-yellow-200 bg-yellow-50/60 p-4 text-sm text-yellow-900/70 font-zh">
                      {getText(
                        '登录/注册将跳转到外部认证页面，完成后会返回当前站点。',
                        'Login/Register will redirect to an external auth page and return here after success.',
                        'ログイン/登録は外部認証ページへ移動し、完了後に戻ります。'
                      )}
                    </div>
                    <button
                      onClick={mode === 'login' ? handleLogin : handleRegister}
                      disabled={loading}
                      className="w-full bg-yellow-900 text-white py-5 rounded-full font-black tracking-[0.3em] uppercase hover:bg-orange-600 transition-all shadow-lg mt-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                      {mode === 'login'
                        ? getText('前往登录', 'Continue to Login', 'ログインへ')
                        : getText('前往注册', 'Continue to Register', '登録へ')
                      }
                    </button>
                  </>
                ) : (
                  <>
                    {mode === 'register' && (
                      <div className="relative flex items-center bg-white border-2 border-yellow-300 rounded-2xl focus-within:border-yellow-500 focus-within:ring-2 focus-within:ring-yellow-200/50 transition-all">
                        <div className="pl-5 text-yellow-500">
                          <User className="w-5 h-5" />
                        </div>
                        <input 
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={getText('昵称 *', 'Name *', 'ニックネーム *')}
                          className="w-full bg-transparent px-4 py-4 outline-none text-yellow-900 font-zh placeholder:text-yellow-900/30 text-lg"
                        />
                      </div>
                    )}

                    <div className="relative flex items-center bg-white border-2 border-yellow-300 rounded-2xl focus-within:border-yellow-500 focus-within:ring-2 focus-within:ring-yellow-200/50 transition-all">
                      <div ref={countrySelectRef} className="relative">
                        <button 
                          type="button"
                          onClick={() => setShowCountrySelect(!showCountrySelect)}
                          className="flex items-center gap-1 pl-5 pr-3 text-yellow-900 font-bold text-sm border-r border-yellow-100 h-14 hover:bg-yellow-50/50 transition-colors rounded-l-2xl"
                        >
                          <span>{selectedCountry.flag}</span>
                          <span>{selectedCountry.code}</span>
                          <ChevronDown size={14} className={`transition-transform duration-300 ${showCountrySelect ? 'rotate-180' : ''}`} />
                        </button>
                        
                        <AnimatePresence>
                          {showCountrySelect && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="absolute top-full left-0 mt-2 w-40 bg-white border-2 border-yellow-200 rounded-xl shadow-xl overflow-hidden py-2 z-50"
                            >
                              {countryCodes.map((country) => (
                                <button
                                  key={country.code}
                                  type="button"
                                  onClick={() => handleSelectCountry(country)}
                                  className={`w-full px-4 py-2 hover:bg-yellow-50 text-sm font-bold text-yellow-900 flex items-center gap-2 ${
                                    selectedCountry.code === country.code ? 'bg-yellow-50' : ''
                                  }`}
                                >
                                  <span>{country.flag}</span>
                                  <span>{country.code}</span>
                                  <span className="text-yellow-600 text-xs">{country.name}</span>
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <input 
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder={getText('手机号 *', 'Phone *', '電話番号 *')}
                        className="w-full bg-transparent px-4 py-4 outline-none text-yellow-900 font-zh placeholder:text-yellow-900/30 text-lg"
                      />
                    </div>

                    <div className="relative flex items-center bg-white border-2 border-yellow-300 rounded-2xl focus-within:border-yellow-500 focus-within:ring-2 focus-within:ring-yellow-200/50 transition-all">
                      <div className="pl-5 text-yellow-500">
                        <Lock className="w-5 h-5" />
                      </div>
                      <input 
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={getText('密码 *', 'Password *', 'パスワード *')}
                        className="w-full bg-transparent px-4 py-4 outline-none text-yellow-900 font-zh placeholder:text-yellow-900/30 text-lg"
                      />
                    </div>

                    {mode === 'register' && (
                      <>
                        <div className="relative flex items-center bg-white border-2 border-yellow-300 rounded-2xl focus-within:border-yellow-500 focus-within:ring-2 focus-within:ring-yellow-200/50 transition-all">
                          <div className="pl-5 text-yellow-500">
                            <Lock className="w-5 h-5" />
                          </div>
                          <input 
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder={getText('确认密码 *', 'Confirm Password *', 'パスワード確認 *')}
                            className="w-full bg-transparent px-4 py-4 outline-none text-yellow-900 font-zh placeholder:text-yellow-900/30 text-lg"
                          />
                        </div>

                        <p className="text-xs text-yellow-900/40 px-2">
                          {getText(
                            '密码要求：至少8位，包含大小写字母和数字',
                            'Password: min 8 chars, include uppercase, lowercase and number',
                            'パスワード：8文字以上、大文字・小文字・数字を含む'
                          )}
                        </p>
                      </>
                    )}
                    
                    <button 
                      onClick={mode === 'login' ? handleLogin : handleRegister}
                      disabled={loading}
                      className="w-full bg-yellow-900 text-white py-5 rounded-full font-black tracking-[0.3em] uppercase hover:bg-orange-600 transition-all shadow-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                      {mode === 'login' 
                        ? getText('登录', 'Login', 'ログイン')
                        : getText('注册', 'Register', '登録')
                      }
                    </button>
                  </>
                )}
              </div>

              <div className="absolute bottom-6 right-8 opacity-40">
                 <p className="text-[9px] font-mono text-yellow-950 uppercase tracking-[0.2em] font-bold">{t.auth.powered}</p>
              </div>
            </div>

            {!isExternal && (
            <div className="w-full md:w-1/2 bg-yellow-50/50 p-10 flex flex-col items-center justify-center border-t md:border-t-0 border-yellow-100">
               <div 
                 className="bg-white p-6 rounded-3xl shadow-lg mb-6 border-4 border-yellow-200 cursor-pointer group"
                 onClick={handleRefreshQR}
               >
                  <div className="w-48 h-48 bg-yellow-900/5 flex items-center justify-center rounded-xl relative overflow-hidden">
                     <QrCode key={qrKey} className="w-24 h-24 text-yellow-600 group-hover:scale-110 transition-transform" />
                     
                     <div className={`absolute inset-0 bg-white/90 flex flex-col items-center justify-center transition-opacity ${qrCooldown > 0 ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                        {qrCooldown > 0 ? (
                          <>
                            <RefreshCw className="w-8 h-8 text-yellow-600 mb-2" />
                            <span className="text-yellow-700 font-bold text-sm">{qrCooldown}s 后可刷新</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-8 h-8 text-yellow-600 mb-2" />
                            <span className="text-yellow-700 font-bold text-sm">点击刷新</span>
                          </>
                        )}
                     </div>
                  </div>
               </div>
               <div className="text-center">
                  <h3 className="text-xl font-heading font-black text-yellow-900 mb-2 uppercase tracking-tight">DIMENSION BOX</h3>
                  <p className="text-sm text-yellow-800/60 font-zh">
                    {getText('扫码登录狸想城APP', 'Scan to login with Lifurry APP', 'アプリでスキャンしてログイン')}
                  </p>
                  <p className="text-xs text-yellow-800/40 font-zh mt-1">
                    {getText('点击二维码可刷新', 'Click QR to refresh', 'クリックして更新')}
                  </p>
               </div>
            </div>
            )}
            
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
