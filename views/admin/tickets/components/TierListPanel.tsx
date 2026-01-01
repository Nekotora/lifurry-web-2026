import React from 'react';
import { ArrowDown, ArrowUp, CheckCircle, Edit, Plus, Ticket, Trash2 } from 'lucide-react';
import { TicketTier } from '../types';

interface TierListPanelProps {
  tiers: TicketTier[];
  onCreate: () => void;
  onEdit: (tier: TicketTier) => void;
  onDeleteRequest: (id: string) => void;
  onMove: (index: number, direction: 'up' | 'down') => void;
}

const TierListPanel: React.FC<TierListPanelProps> = ({
  tiers,
  onCreate,
  onEdit,
  onDeleteRequest,
  onMove,
}) => {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <p className="text-slate-500 text-sm">配置前台显示的票务档位，支持排序</p>
        <button
          onClick={onCreate}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          添加档位
        </button>
      </div>

      {tiers.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <Ticket className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>暂无票务档位，点击上方按钮添加</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tiers.map((tier, index) => (
            <div key={tier.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => onMove(index, 'up')}
                  disabled={index === 0}
                  className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onMove(index, 'down')}
                  disabled={index === tiers.length - 1}
                  className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-bold text-slate-900">{tier.name}</h3>
                  <span className="text-lg font-bold text-emerald-600">{tier.price}</span>
                  {tier.originalPrice && (
                    <span className="text-sm text-slate-400 line-through">{tier.originalPrice}</span>
                  )}
                </div>
                <p className="text-sm text-slate-500 mb-2">{tier.desc}</p>
                <div className="flex flex-wrap gap-2">
                  {tier.benefits.slice(0, 4).map((benefit, i) => (
                    <span
                      key={i}
                      className={`px-2 py-0.5 text-xs rounded flex items-center gap-1 ${
                        benefit.type === 'premium'
                          ? 'bg-amber-100 text-amber-700 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                      }`}
                    >
                      <CheckCircle
                        className={`w-3 h-3 ${
                          benefit.type === 'premium' ? 'text-amber-600' : 'text-emerald-600'
                        }`}
                      />
                      {benefit.text}
                    </span>
                  ))}
                  {tier.benefits.length > 4 && (
                    <span className="px-2 py-0.5 text-xs text-slate-400">
                      +{tier.benefits.length - 4} 更多
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onEdit(tier)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteRequest(tier.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TierListPanel;


