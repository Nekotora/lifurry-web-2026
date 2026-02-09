



/**
 * @deprecated 此后台票务管理视图需要根据新的 Pencil 前端设计进行重写。
 * 新前端 UI 已更新至 TicketView.tsx（2026 接触季版本），
 * 包含全新的三级权益卡片、英雄区域、展会须知等区块。
 * 后台需要适配新的数据结构：
 *   - 每级票务只存储该级独有的权益（不再重复包含低级权益）
 *   - 新增「展会须知」内容管理
 *   - 活动信息（season/date/duration/location）需要前后台同步
 */
import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Ticket,
  Calendar,
} from 'lucide-react';
import { contentApi, Content } from '../../services/api';
import { useToast } from '../../components/admin/ToastProvider';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { initTicketData } from '../../services/dataInit';
import { safeParseJsonObject } from './shared/json';
import { DEFAULT_TICKET_TEMPLATES } from './tickets/templates';
import type { Benefit, EventInfo, TicketTier } from './tickets/types';
import TicketHeader from './tickets/components/TicketHeader';
import EventInfoPanel from './tickets/components/EventInfoPanel';
import TierListPanel from './tickets/components/TierListPanel';
import TierEditorModal from './tickets/components/TierEditorModal';

const EVENT_INFO_KEYS = ['season', 'title', 'quote', 'date', 'duration', 'location', 'address', 'image'] as const;

function pickEventInfo(input: Record<string, any>): Partial<EventInfo> {
  const out: Record<string, any> = {};
  EVENT_INFO_KEYS.forEach((k) => {
    if (input[k] !== undefined) out[k] = input[k];
  });
  return out as Partial<EventInfo>;
}

const TicketManageView: React.FC = () => {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'event' | 'tiers'>('event');

  
  const [eventInfo, setEventInfo] = useState<EventInfo>({
    season: '',
    title: '',
    quote: '',
    date: '',
    duration: '',
    location: '',
    address: '',
    image: '',
  });

  
  const [tiers, setTiers] = useState<TicketTier[]>([]);
  const [showTierEditor, setShowTierEditor] = useState(false);
  const [editingTier, setEditingTier] = useState<TicketTier | null>(null);
  const [deleteTierConfirm, setDeleteTierConfirm] = useState<string | null>(null);
  const [repairConfirmOpen, setRepairConfirmOpen] = useState(false);
  const [tierForm, setTierForm] = useState<TicketTier>({
    id: '',
    name: '',
    price: '',
    originalPrice: '',
    priceLabel: '',
    desc: '',
    benefits: [],
    image: '',
    sortOrder: 0,
  });
  const [benefitInput, setBenefitInput] = useState('');
  const [benefitType, setBenefitType] = useState<'basic' | 'premium'>('basic');

  
  const fetchData = async () => {
    if (tiers.length === 0) setLoading(true);
    try {

      const eventResponse = await contentApi.getContents({
        type: 'CONFIG',
        search: 'event-info',
        limit: 1,
      });
      if (eventResponse.success && eventResponse.data.items.length > 0) {
        const config = eventResponse.data.items[0];
        if (config.metadata) {
          const parsed = safeParseJsonObject(config.metadata);
          setEventInfo((prev) => ({ ...prev, ...pickEventInfo(parsed) }));
        }
      }

      
      let tiersResponse = await contentApi.getContents({
        type: 'TICKET',
        limit: 100,
      });
      
      
      if (tiersResponse.success && tiersResponse.data.items.length === 0) {
        try {
          const initResult = await initTicketData();
          if (initResult.success) {
            
            tiersResponse = await contentApi.getContents({
              type: 'TICKET',
              limit: 100,
            });
          }
        } catch (error) {
          console.error('自动初始化票务数据失败:', error);
        }
      }
      
      
      if (tiersResponse.success) {
        const loadedTiers = tiersResponse.data.items
          .map((item) => {
            const metadata = safeParseJsonObject(item.metadata);
            
            let benefits: Benefit[] = [];
            if (metadata.benefits) {
              if (Array.isArray(metadata.benefits)) {
                benefits = metadata.benefits.map((b: any) => {
                  if (typeof b === 'string') {
                    
                    return { text: b, type: 'basic' as const };
                  } else if (b && typeof b === 'object' && b.text) {
                    
                    return { text: b.text, type: b.type || 'basic' };
                  }
                  return { text: String(b), type: 'basic' as const };
                });
              }
            }
            
            return {
              id: item.id,
              name: item.titleCn || '',
              price: metadata.price || '',
              originalPrice: metadata.originalPrice !== undefined ? metadata.originalPrice : '',
              priceLabel: metadata.priceLabel !== undefined ? metadata.priceLabel : '',
              desc: item.contentCn || '',
              benefits: benefits,
              image: item.image || '',
              sortOrder: item.sortOrder,
            };
          })
          .sort((a, b) => a.sortOrder - b.sortOrder);
        setTiers(loadedTiers);
      }
    } catch (error) {
      toast.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  
  const handleRepairTickets = async () => {
    setRepairConfirmOpen(false);
    setSaving(true);
    try {
      const resp = await contentApi.getContents({ type: 'TICKET', limit: 100 });
      if (!resp.success) {
        toast.error('获取票务数据失败');
        return;
      }

      let fixedCount = 0;

      for (const item of resp.data.items) {
        const name = (item.titleCn || '').trim();
        const tpl = DEFAULT_TICKET_TEMPLATES.find((t) => name === t.name || name.startsWith(t.name));
        if (!tpl) continue;

        const metadata = safeParseJsonObject(item.metadata);
        let changed = false;

        
        if (!metadata.price || String(metadata.price).trim() === '') {
          metadata.price = tpl.price;
          changed = true;
        }

        
        const benefitsArr = Array.isArray(metadata.benefits) ? metadata.benefits : [];
        if (benefitsArr.length === 0) {
          metadata.benefits = tpl.benefits.map((b) => ({ text: b, type: 'basic' as const }));
          changed = true;
        }

        
        if ('originalPrice' in tpl && (tpl as any).originalPrice !== undefined && metadata.originalPrice === undefined) {
          metadata.originalPrice = (tpl as any).originalPrice;
          changed = true;
        }
        if ('priceLabel' in tpl && (tpl as any).priceLabel !== undefined && metadata.priceLabel === undefined) {
          metadata.priceLabel = (tpl as any).priceLabel;
          changed = true;
        }

        
        const shouldFillDesc = !item.contentCn || String(item.contentCn).trim() === '';
        if (shouldFillDesc && tpl.desc) {
          await contentApi.updateContent(item.id, {
            metadata: JSON.stringify(metadata),
            contentCn: tpl.desc,
          });
          fixedCount++;
          continue;
        }

        if (changed) {
          await contentApi.updateContent(item.id, {
            metadata: JSON.stringify(metadata),
          });
          fixedCount++;
        }
      }

      toast.success(fixedCount > 0 ? `已修复 ${fixedCount} 条票务数据` : '未发现需要修复的票务数据');
      fetchData();
    } catch (error) {
      console.error('修复票务数据失败:', error);
      toast.error('修复失败');
    } finally {
      setSaving(false);
    }
  };

  
  const handleSaveEventInfo = async () => {
    setSaving(true);
    try {
      
      const response = await contentApi.getContents({
        type: 'CONFIG',
        search: 'event-info',
        limit: 1,
      });

      const data = {
        type: 'CONFIG' as const,
        slug: 'event-info',
        titleCn: '活动信息配置',
        metadata: JSON.stringify(pickEventInfo(eventInfo as any)),
        status: 'PUBLISHED' as const,
      };

      if (response.success && response.data.items.length > 0) {
        await contentApi.updateContent(response.data.items[0].id, data);
      } else {
        await contentApi.createContent(data);
      }

      toast.success('活动信息已保存');
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  
  const handleCreateTier = () => {
    setEditingTier(null);
    setTierForm({
      id: '',
      name: '',
      price: '',
      originalPrice: '',
      priceLabel: '',
      desc: '',
      benefits: [],
      image: '',
      sortOrder: tiers.length,
    });
    setBenefitInput('');
    setBenefitType('basic');
    setShowTierEditor(true);
  };

  
  const handleEditTier = (tier: TicketTier) => {
    setEditingTier(tier);
    setTierForm({ ...tier });
    setBenefitInput('');
    setBenefitType('basic');
    setShowTierEditor(true);
  };

  
  const handleAddBenefit = () => {
    if (benefitInput.trim()) {
      setTierForm((prev) => ({
        ...prev,
        benefits: [...prev.benefits, { text: benefitInput.trim(), type: benefitType }],
      }));
      setBenefitInput('');
      setBenefitType('basic'); 
    }
  };

  
  const handleRemoveBenefit = (index: number) => {
    setTierForm((prev) => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index),
    }));
  };

  
  const handleToggleBenefitType = (index: number) => {
    setTierForm((prev) => ({
      ...prev,
      benefits: prev.benefits.map((b, i) =>
        i === index ? { ...b, type: b.type === 'premium' ? 'basic' : 'premium' } : b
      ),
    }));
  };

  
  const handleSaveTier = async () => {
    if (!tierForm.name.trim()) {
      toast.warning('请填写档位名称');
      return;
    }
    
    if (!editingTier && !tierForm.price.trim()) {
      toast.warning('请填写价格');
      return;
    }
    
    if (editingTier && !tierForm.price.trim()) {
      console.warn('编辑模式下价格为空，将保留现有价格');
    }

    setSaving(true);
    try {
      
      let slug = `ticket-${tierForm.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`;
      if (!slug.match(/^[a-z0-9-]+$/) || slug === 'ticket-') {
        
        slug = `ticket-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
      }

      if (editingTier) {
        
        const existingContent = await contentApi.getContent(editingTier.id);
        
        if (!existingContent.success || !existingContent.data) {
          toast.error('无法获取现有数据');
          return;
        }

        
        const existingMetadata = safeParseJsonObject(existingContent.data.metadata);

        
        const updateData: any = {
          type: 'TICKET' as const,
          titleCn: tierForm.name,
          contentCn: tierForm.desc || '', 
          sortOrder: tierForm.sortOrder,
          status: 'PUBLISHED' as const,
        };

        
        if (tierForm.image && tierForm.image.trim()) {
          updateData.image = tierForm.image;
        } else if (existingContent.data.image) {
          
          updateData.image = existingContent.data.image;
        } else {
          
          updateData.image = '';
        }

        
        const metadata: any = {
          ...existingMetadata, 
        };
        
        
        if (tierForm.price !== undefined && tierForm.price !== null && tierForm.price.trim() !== '') {
          metadata.price = tierForm.price;
        }
        
        
        
        if (tierForm.benefits && tierForm.benefits.length > 0) {
          metadata.benefits = tierForm.benefits;
        }
        
        
        
        if (tierForm.originalPrice !== undefined && tierForm.originalPrice !== null) {
          metadata.originalPrice = tierForm.originalPrice;
        }
        
        
        
        if (tierForm.priceLabel !== undefined && tierForm.priceLabel !== null) {
          metadata.priceLabel = tierForm.priceLabel;
        }
        

        updateData.metadata = JSON.stringify(metadata);

        await contentApi.updateContent(editingTier.id, updateData);
        toast.success('票务档位已更新');
      } else {
        
        const data = {
          type: 'TICKET' as const,
          slug,
          titleCn: tierForm.name,
          contentCn: tierForm.desc,
          image: tierForm.image || undefined,
          sortOrder: tierForm.sortOrder,
          metadata: JSON.stringify({
            price: tierForm.price,
            originalPrice: tierForm.originalPrice || '',
            priceLabel: tierForm.priceLabel || '',
            benefits: tierForm.benefits, 
          }),
          status: 'PUBLISHED' as const,
        };

        await contentApi.createContent(data);
        toast.success('票务档位已创建');
      }

      setShowTierEditor(false);
      fetchData();
    } catch (error) {
      toast.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  
  const handleDeleteTier = async (id: string) => {
    try {
      await contentApi.deleteContent(id);
      toast.success('票务档位已删除');
      setDeleteTierConfirm(null);
      fetchData();
    } catch (error) {
      toast.error('删除失败');
    }
  };

  
  const handleMoveTier = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= tiers.length) return;

    const current = tiers[index];
    const target = tiers[newIndex];

    try {
      await Promise.all([
        contentApi.updateContent(current.id, { sortOrder: target.sortOrder }),
        contentApi.updateContent(target.id, { sortOrder: current.sortOrder }),
      ]);
      fetchData();
    } catch (error) {
      toast.error('调整排序失败');
    }
  };

  return (
    <div className="space-y-6">
      <TicketHeader loading={loading} saving={saving} onRepair={() => setRepairConfirmOpen(true)} />

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex border-b border-slate-100">
          <button
            onClick={() => setActiveTab('event')}
            className={`flex-1 px-6 py-4 font-medium transition-colors ${
              activeTab === 'event'
                ? 'text-emerald-600 border-b-2 border-emerald-500'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Calendar className="w-4 h-4 inline mr-2" />
            活动信息
          </button>
          <button
            onClick={() => setActiveTab('tiers')}
            className={`flex-1 px-6 py-4 font-medium transition-colors ${
              activeTab === 'tiers'
                ? 'text-emerald-600 border-b-2 border-emerald-500'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Ticket className="w-4 h-4 inline mr-2" />
            票务档位
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
          </div>
        ) : activeTab === 'event' ? (
          <EventInfoPanel value={eventInfo} onChange={setEventInfo} saving={saving} onSave={handleSaveEventInfo} />
        ) : (
          <TierListPanel
            tiers={tiers}
            onCreate={handleCreateTier}
            onEdit={handleEditTier}
            onDeleteRequest={setDeleteTierConfirm}
            onMove={handleMoveTier}
          />
        )}
      </div>

      <TierEditorModal
        open={showTierEditor}
        saving={saving}
        editingTier={editingTier}
        tierForm={tierForm}
        onTierFormChange={setTierForm}
        benefitInput={benefitInput}
        onBenefitInputChange={setBenefitInput}
        benefitType={benefitType}
        onBenefitTypeChange={setBenefitType}
        onAddBenefit={handleAddBenefit}
        onRemoveBenefit={handleRemoveBenefit}
        onToggleBenefitType={handleToggleBenefitType}
        onClose={() => setShowTierEditor(false)}
        onSave={handleSaveTier}
      />

      <ConfirmDialog
        isOpen={!!deleteTierConfirm}
        onClose={() => setDeleteTierConfirm(null)}
        onConfirm={() => deleteTierConfirm && handleDeleteTier(deleteTierConfirm)}
        title="删除票务档位"
        message="确定要删除这个票务档位吗？此操作不可恢复。"
        confirmText="删除"
        type="danger"
      />

      <ConfirmDialog
        isOpen={repairConfirmOpen}
        onClose={() => setRepairConfirmOpen(false)}
        onConfirm={handleRepairTickets}
        title="修复票务数据"
        message="将尝试修复票务 metadata 的历史转义/序列化问题，并按默认模板补全缺失的价格/权益/描述（仅在缺失时补全）。建议先备份数据库。"
        confirmText="开始修复"
        type="warning"
        loading={saving}
      />
    </div>
  );
};

export default TicketManageView;

