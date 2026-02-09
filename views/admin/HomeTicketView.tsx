import React, { useEffect, useState } from 'react';
import { RefreshCw, Plus, X, Save, Ticket } from 'lucide-react';
import { contentApi, Content } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import { safeParseJsonObject } from './shared/json';

/* ─── Types ───────────────────────────────────────────── */

type BenefitColor = 'blue' | 'purple' | 'orange';

interface TicketBenefit {
  text: string;
  color: BenefitColor;
}

interface TicketCardForm {
  id?: string;
  name: string;
  price: string;
  originalPrice: string;
  benefits: TicketBenefit[];
  sortOrder: number;
  dirty: boolean;
}

/* ─── Constants ───────────────────────────────────────── */

const BENEFIT_COLOR_OPTIONS: { value: BenefitColor; label: string; hex: string }[] = [
  { value: 'blue', label: '蓝色', hex: '#45c3ea' },
  { value: 'purple', label: '紫色', hex: '#e059f8' },
  { value: 'orange', label: '橙色', hex: '#fa9020' },
];

const TIER_ACCENT = ['#45c3ea', '#e059f8', '#fa9020'];
const MAX_BENEFITS = 30;
const MAX_TICKETS = 3;

/* ─── Helpers ─────────────────────────────────────────── */

function colorHex(color: BenefitColor): string {
  return BENEFIT_COLOR_OPTIONS.find(c => c.value === color)?.hex || '#45c3ea';
}

function normalizeBenefit(b: any): TicketBenefit {
  if (typeof b === 'string') return { text: b, color: 'blue' };
  if (b && typeof b === 'object') {
    if (b.color && ['blue', 'purple', 'orange'].includes(b.color)) {
      return { text: b.text || '', color: b.color };
    }
    // Legacy format: type: basic/premium
    if (b.type === 'premium') return { text: b.text || '', color: 'purple' };
    return { text: b.text || '', color: 'blue' };
  }
  return { text: String(b), color: 'blue' };
}

function contentToForm(content: Content, index: number): TicketCardForm {
  const meta = safeParseJsonObject(content.metadata);
  return {
    id: content.id,
    name: content.titleCn || '',
    price: meta.price || '',
    originalPrice: meta.originalPrice || '',
    benefits: Array.isArray(meta.benefits) ? meta.benefits.map(normalizeBenefit) : [],
    sortOrder: content.sortOrder ?? index,
    dirty: false,
  };
}

/* ─── Component ───────────────────────────────────────── */

const HomeTicketView: React.FC = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  const [cards, setCards] = useState<TicketCardForm[]>([]);
  const [newBenefitText, setNewBenefitText] = useState<string[]>(['', '', '']);
  const [newBenefitColor, setNewBenefitColor] = useState<BenefitColor[]>(['blue', 'blue', 'blue']);

  /* Load */
  const fetchData = async () => {
    if (cards.length === 0) setLoading(true);
    try {
      const resp = await contentApi.getContents({ type: 'TICKET', limit: 100 });
      if (resp.success) {
        const sorted = [...resp.data.items]
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .slice(0, MAX_TICKETS);
        setCards(sorted.map((item, i) => contentToForm(item, i)));
      }
    } catch {
      toast.error('加载票务数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  /* Mutations */
  const update = (idx: number, patch: Partial<TicketCardForm>) => {
    setCards(prev => prev.map((c, i) => i === idx ? { ...c, ...patch, dirty: true } : c));
  };

  const addBenefit = (ci: number) => {
    const text = newBenefitText[ci]?.trim();
    if (!text) return;
    const card = cards[ci];
    if (card.benefits.length >= MAX_BENEFITS) {
      toast.warning(`每张票最多 ${MAX_BENEFITS} 个权益标签`);
      return;
    }
    update(ci, { benefits: [...card.benefits, { text, color: newBenefitColor[ci] }] });
    setNewBenefitText(prev => prev.map((v, i) => i === ci ? '' : v));
  };

  const removeBenefit = (ci: number, bi: number) => {
    update(ci, { benefits: cards[ci].benefits.filter((_, i) => i !== bi) });
  };

  const cycleBenefitColor = (ci: number, bi: number) => {
    const b = cards[ci].benefits[bi];
    const next: BenefitColor = b.color === 'blue' ? 'purple' : b.color === 'purple' ? 'orange' : 'blue';
    update(ci, { benefits: cards[ci].benefits.map((x, i) => i === bi ? { ...x, color: next } : x) });
  };

  const addNewCard = () => {
    if (cards.length >= MAX_TICKETS) return;
    setCards(prev => [...prev, {
      name: '',
      price: '',
      originalPrice: '',
      benefits: [],
      sortOrder: prev.length,
      dirty: true,
    }]);
    setNewBenefitText(prev => [...prev, '']);
    setNewBenefitColor(prev => [...prev, 'blue']);
  };

  /* Save */
  const saveCard = async (ci: number) => {
    const card = cards[ci];
    if (!card.name.trim()) { toast.warning('请填写票务名称'); return; }
    if (!card.price.trim()) { toast.warning('请填写售价'); return; }

    setSavingIdx(ci);
    try {
      const metadata = JSON.stringify({
        price: card.price,
        originalPrice: card.originalPrice || '',
        benefits: card.benefits,
      });

      if (card.id) {
        await contentApi.updateContent(card.id, {
          type: 'TICKET',
          titleCn: card.name,
          sortOrder: card.sortOrder,
          metadata,
          status: 'PUBLISHED',
        });
      } else {
        const slug = `ticket-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        const resp = await contentApi.createContent({
          type: 'TICKET',
          slug,
          titleCn: card.name,
          sortOrder: card.sortOrder,
          metadata,
          status: 'PUBLISHED',
        });
        if (resp.success && resp.data) {
          setCards(prev => prev.map((c, i) => i === ci ? { ...c, id: resp.data.id, dirty: false } : c));
        }
      }
      setCards(prev => prev.map((c, i) => i === ci ? { ...c, dirty: false } : c));
      toast.success(`"${card.name}" 已保存`);
    } catch {
      toast.error('保存失败');
    } finally {
      setSavingIdx(null);
    }
  };

  /* Render */
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">票务大厅配置</h1>
          <p className="text-slate-500 mt-1">配置前台票务卡片（最多 {MAX_TICKETS} 张票，每张最多 {MAX_BENEFITS} 个权益标签）</p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="p-2.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          title="刷新"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
        </div>
      ) : (
        <>
          <div className="space-y-6">
            {cards.map((card, ci) => {
              const accent = TIER_ACCENT[ci] || TIER_ACCENT[0];
              return (
                <div key={card.id || `new-${ci}`} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                  {/* Header bar */}
                  <div
                    className="px-6 py-4 flex items-center gap-3 border-b border-slate-100"
                    style={{ borderLeftWidth: 4, borderLeftColor: accent }}
                  >
                    <Ticket className="w-5 h-5 flex-shrink-0" style={{ color: accent }} />
                    <span className="font-bold text-slate-900 text-lg">
                      {card.name || `票务 ${ci + 1}（未命名）`}
                    </span>
                    {card.dirty && <span className="ml-2 text-xs text-amber-500 font-medium">● 未保存</span>}
                    {card.price && (
                      <span className="ml-auto text-lg font-bold" style={{ color: accent }}>{card.price}</span>
                    )}
                    {card.originalPrice && (
                      <span className="text-sm text-slate-400 line-through">{card.originalPrice}</span>
                    )}
                  </div>

                  <div className="p-6 space-y-5">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">票务名称 *</label>
                      <input
                        type="text"
                        value={card.name}
                        onChange={e => update(ci, { name: e.target.value })}
                        placeholder="如：普通票权益包"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                      />
                    </div>

                    {/* Prices */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">售价 *（橙色大字）</label>
                        <input
                          type="text"
                          value={card.price}
                          onChange={e => update(ci, { price: e.target.value })}
                          placeholder="￥298"
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">原价（灰色划线价，留空不显示）</label>
                        <input
                          type="text"
                          value={card.originalPrice}
                          onChange={e => update(ci, { originalPrice: e.target.value })}
                          placeholder="￥338"
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200"
                        />
                      </div>
                    </div>

                    {/* Benefits */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-slate-700">
                          权益标签（{card.benefits.length}/{MAX_BENEFITS}）
                        </label>
                        <div className="flex items-center gap-1 text-xs text-slate-400">
                          <span className="inline-block w-2 h-2 rounded-sm" style={{ backgroundColor: '#45c3ea' }} /> 蓝色在最上
                          <span className="inline-block w-2 h-2 rounded-sm ml-2" style={{ backgroundColor: '#e059f8' }} /> 紫色居中
                          <span className="inline-block w-2 h-2 rounded-sm ml-2" style={{ backgroundColor: '#fa9020' }} /> 橙色在最下
                        </div>
                      </div>

                      {/* Add input */}
                      <div className="flex gap-2 mb-3">
                        <input
                          type="text"
                          value={newBenefitText[ci] || ''}
                          onChange={e => setNewBenefitText(prev => prev.map((v, i) => i === ci ? e.target.value : v))}
                          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addBenefit(ci); } }}
                          placeholder="输入权益名称，按回车添加"
                          className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 text-sm"
                          disabled={card.benefits.length >= MAX_BENEFITS}
                        />
                        <div className="flex items-center rounded-xl border border-slate-200 overflow-hidden">
                          {BENEFIT_COLOR_OPTIONS.map(bc => (
                            <button
                              key={bc.value}
                              type="button"
                              onClick={() => setNewBenefitColor(prev => prev.map((v, i) => i === ci ? bc.value : v))}
                              className="px-3 py-2.5 text-xs font-medium transition-colors"
                              style={
                                newBenefitColor[ci] === bc.value
                                  ? { backgroundColor: bc.hex, color: '#fff' }
                                  : { color: '#64748b' }
                              }
                            >
                              {bc.label}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => addBenefit(ci)}
                          disabled={card.benefits.length >= MAX_BENEFITS}
                          className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors text-sm disabled:opacity-50"
                        >
                          添加
                        </button>
                      </div>

                      {/* Benefit list */}
                      <div className="space-y-1">
                        {card.benefits.length === 0 ? (
                          <p className="text-sm text-slate-400 py-3 text-center">暂无权益标签，请在上方添加</p>
                        ) : (
                          card.benefits.map((benefit, bi) => (
                            <div key={bi} className="flex items-center gap-2 py-1 px-2 rounded-lg group hover:bg-slate-50">
                              <div
                                className="w-[3px] h-4 rounded-sm flex-shrink-0"
                                style={{ backgroundColor: colorHex(benefit.color) }}
                              />
                              <span className="text-sm text-slate-700 flex-1">{benefit.text}</span>
                              <button
                                type="button"
                                onClick={() => cycleBenefitColor(ci, bi)}
                                className="opacity-0 group-hover:opacity-100 px-2 py-0.5 rounded text-xs font-medium transition-all"
                                style={{
                                  backgroundColor: colorHex(benefit.color) + '22',
                                  color: colorHex(benefit.color),
                                }}
                                title="点击切换颜色"
                              >
                                {BENEFIT_COLOR_OPTIONS.find(c => c.value === benefit.color)?.label}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeBenefit(ci, bi)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-all"
                                title="删除"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Save */}
                    <div className="flex justify-end pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => saveCard(ci)}
                        disabled={savingIdx === ci}
                        className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        {savingIdx === ci ? '保存中...' : '保存'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add card button */}
          {cards.length < MAX_TICKETS && (
            <button
              onClick={addNewCard}
              className="w-full py-8 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:border-emerald-300 hover:text-emerald-500 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              添加票务卡片（{cards.length}/{MAX_TICKETS}）
            </button>
          )}
        </>
      )}
    </div>
  );
};

export default HomeTicketView;
