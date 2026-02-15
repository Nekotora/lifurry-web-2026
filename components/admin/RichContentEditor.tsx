import React, { useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ImagePlus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Upload,
  X,
  Image,
  RefreshCw,
  Check,
  GripVertical,
} from 'lucide-react';
import { uploadApi, Upload as UploadType } from '../../services/api';
import { normalizeImageUrl } from '../../views/admin/shared/image';

export interface ContentBlock {
  type: 'text' | 'image';
  value: string; // text content or image URL
  caption?: string; // optional caption for images
}

interface RichContentEditorProps {
  value: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
  category?: string;
}

/** Parse contentCn string into blocks (backward compatible) */
export function parseContentBlocks(raw: string): ContentBlock[] {
  if (!raw) return [{ type: 'text', value: '' }];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].type) {
      return parsed;
    }
  } catch {
    // not JSON — treat as plain text
  }
  return [{ type: 'text', value: raw }];
}

/** Serialize blocks back to contentCn string */
export function serializeContentBlocks(blocks: ContentBlock[]): string {
  // If there's only one text block with no images, keep as plain text for simplicity
  if (
    blocks.length === 1 &&
    blocks[0].type === 'text' &&
    !blocks.some((b) => b.type === 'image')
  ) {
    return blocks[0].value;
  }
  return JSON.stringify(blocks);
}

/** Extract plain text preview from blocks (for list excerpts) */
export function extractTextPreview(raw: string, maxLen = 200): string {
  const blocks = parseContentBlocks(raw);
  const texts = blocks
    .filter((b) => b.type === 'text')
    .map((b) => b.value)
    .join('\n');
  return texts.length > maxLen ? texts.slice(0, maxLen) + '...' : texts;
}

// ── Inline Image Gallery Picker ──────────────────────────────────

interface InlineGalleryProps {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  category?: string;
}

const InlineGallery: React.FC<InlineGalleryProps> = ({
  open,
  onClose,
  onSelect,
  category,
}) => {
  const [gallery, setGallery] = useState<UploadType[]>([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (open) {
      setLoading(true);
      uploadApi
        .getUploads({ limit: 100, category: category || undefined })
        .then((res) => {
          if (res.success && res.data) setGallery(res.data.items);
          else setGallery([]);
        })
        .catch(() => setGallery([]))
        .finally(() => setLoading(false));
    }
  }, [open, category]);

  return ReactDOM.createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-[70] flex items-center justify-center p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="w-full max-w-3xl bg-white rounded-2xl shadow-xl max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">
                选择图片插入正文
              </h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
                </div>
              ) : gallery.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Image className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>媒体库暂无图片</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                  {gallery.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelect(item.url);
                        onClose();
                      }}
                      className="relative aspect-square rounded-xl overflow-hidden border-2 border-slate-200 transition-all hover:border-emerald-400"
                    >
                      <img
                        src={normalizeImageUrl(item.url)}
                        alt={item.alt || item.filename}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

// ── Main Editor ──────────────────────────────────────────────────

const RichContentEditor: React.FC<RichContentEditorProps> = ({
  value,
  onChange,
  category,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingAt, setUploadingAt] = useState<number | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [insertIndex, setInsertIndex] = useState<number>(0);

  const blocks = value.length > 0 ? value : [{ type: 'text' as const, value: '' }];

  const updateBlock = (index: number, patch: Partial<ContentBlock>) => {
    const next = blocks.map((b, i) => (i === index ? { ...b, ...patch } : b));
    onChange(next);
  };

  const removeBlock = (index: number) => {
    if (blocks.length <= 1) {
      onChange([{ type: 'text', value: '' }]);
      return;
    }
    onChange(blocks.filter((_, i) => i !== index));
  };

  const moveBlock = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const insertImageBlock = (afterIndex: number, url: string) => {
    const next = [...blocks];
    next.splice(afterIndex + 1, 0, { type: 'image', value: url });
    onChange(next);
  };

  const insertTextBlock = (afterIndex: number) => {
    const next = [...blocks];
    next.splice(afterIndex + 1, 0, { type: 'text', value: '' });
    onChange(next);
  };

  const handleUpload = async (file: File, afterIndex: number) => {
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('图片大小不能超过 5MB');
      return;
    }
    setUploadingAt(afterIndex);
    try {
      const res = await uploadApi.uploadFile(file, '', category);
      if (res.success && res.data) {
        insertImageBlock(afterIndex, res.data.url);
      } else {
        alert('上传失败');
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : '上传失败');
    } finally {
      setUploadingAt(null);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file, insertIndex);
    e.target.value = '';
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInput}
        className="hidden"
      />

      {blocks.map((block, i) => (
        <div key={i} className="group relative">
          {/* Block controls */}
          <div className="absolute -left-9 top-1 flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => moveBlock(i, -1)}
              disabled={i === 0}
              className="p-0.5 text-slate-400 hover:text-slate-600 disabled:opacity-30"
              title="上移"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <GripVertical className="w-4 h-4 text-slate-300 mx-auto" />
            <button
              type="button"
              onClick={() => moveBlock(i, 1)}
              disabled={i === blocks.length - 1}
              className="p-0.5 text-slate-400 hover:text-slate-600 disabled:opacity-30"
              title="下移"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {block.type === 'text' ? (
            <textarea
              value={block.value}
              onChange={(e) => updateBlock(i, { value: e.target.value })}
              rows={Math.max(3, (block.value.match(/\n/g) || []).length + 2)}
              placeholder="输入正文内容..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 resize-y"
            />
          ) : (
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
              <div className="relative">
                <img
                  src={normalizeImageUrl(block.value)}
                  alt=""
                  className="w-full max-h-[400px] object-contain bg-white"
                  onError={(e) => {
                    (e.target as HTMLImageElement).alt = '图片加载失败';
                  }}
                />
              </div>
              <input
                type="text"
                value={block.caption || ''}
                onChange={(e) => updateBlock(i, { caption: e.target.value })}
                placeholder="图片说明（可选）"
                className="w-full px-4 py-2 text-sm border-t border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          )}

          {/* Delete button */}
          <button
            type="button"
            onClick={() => removeBlock(i)}
            className="absolute -right-9 top-1 p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
            title="删除此块"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Insert controls between blocks */}
          <div className="flex items-center justify-center gap-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => insertTextBlock(i)}
              className="text-xs px-3 py-1 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            >
              + 文字
            </button>
            <button
              type="button"
              onClick={() => {
                setInsertIndex(i);
                fileInputRef.current?.click();
              }}
              className="text-xs px-3 py-1 rounded-full border border-emerald-200 text-emerald-600 hover:bg-emerald-50 transition-colors flex items-center gap-1"
            >
              <Upload className="w-3 h-3" />
              上传图片
            </button>
            <button
              type="button"
              onClick={() => {
                setInsertIndex(i);
                setGalleryOpen(true);
              }}
              className="text-xs px-3 py-1 rounded-full border border-emerald-200 text-emerald-600 hover:bg-emerald-50 transition-colors flex items-center gap-1"
            >
              <Image className="w-3 h-3" />
              媒体库
            </button>
            {uploadingAt === i && (
              <RefreshCw className="w-4 h-4 text-emerald-500 animate-spin" />
            )}
          </div>
        </div>
      ))}

      <InlineGallery
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onSelect={(url) => insertImageBlock(insertIndex, url)}
        category={category}
      />
    </div>
  );
};

export default RichContentEditor;
