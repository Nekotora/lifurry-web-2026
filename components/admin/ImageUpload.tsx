



import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image, RefreshCw, Check } from 'lucide-react';
import { uploadApi, Upload as UploadType } from '../../services/api';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  placeholder?: string;
  aspectRatio?: string;
  category?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  value,
  onChange,
  placeholder = '点击或拖拽上传图片',
  aspectRatio = '16/9',
  category,
}) => {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [gallery, setGallery] = useState<UploadType[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('图片大小不能超过 5MB');
      return;
    }

    setUploading(true);
    try {
      const response = await uploadApi.uploadFile(file, '', category);
      if (response.success && response.data) {
        onChange(response.data.url);
      } else {
        alert('上传失败');
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : '上传失败');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUpload(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleUpload(file);
    }
  };

  const loadGallery = async () => {
    setLoadingGallery(true);
    try {
      const response = await uploadApi.getUploads({ 
        limit: 100, 
        category: category || undefined,
      });
      if (response.success && response.data) {
        setGallery(response.data.items);
      } else {
        setGallery([]);
      }
    } catch (error) {
      console.error('加载图库失败:', error);
      setGallery([]);
    } finally {
      setLoadingGallery(false);
    }
  };

  const handleOpenGallery = () => {
    setShowGallery(true);
    loadGallery();
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div
        className={`relative rounded-xl border-2 border-dashed transition-all cursor-pointer overflow-hidden ${
          dragOver
            ? 'border-emerald-400 bg-emerald-50'
            : value
            ? 'border-slate-200 bg-slate-50'
            : 'border-slate-300 hover:border-emerald-300 hover:bg-emerald-50/50'
        }`}
        style={{ aspectRatio }}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        {value ? (
          <div className="relative w-full h-full group">
            <img
              src={(() => {
                if (!value) return '';
                
                const decoded = value
                  .replace(/&\/#x2F;/g, '//') 
                  .replace(/&#x2F;/g, '/')
                  .replace(/&#x27;/g, "'")
                  .replace(/&quot;/g, '"')
                  .replace(/&lt;/g, '<')
                  .replace(/&gt;/g, '>')
                  .replace(/&amp;/g, '&');
                
                return decoded.startsWith('http') || decoded.startsWith('/') 
                  ? decoded 
                  : `/${decoded}`;
              })()}
              alt=""
              className="w-full h-full object-cover"
              onError={(e) => {
                
                const target = e.target as HTMLImageElement;
                target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
              }}
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="p-3 bg-white rounded-xl hover:bg-slate-100 transition-colors"
              >
                <Upload className="w-5 h-5 text-slate-700" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenGallery();
                }}
                className="p-3 bg-white rounded-xl hover:bg-slate-100 transition-colors"
              >
                <Image className="w-5 h-5 text-slate-700" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                }}
                className="p-3 bg-white rounded-xl hover:bg-red-100 transition-colors"
              >
                <X className="w-5 h-5 text-red-600" />
              </button>
            </div>
          </div>
        ) : uploading ? (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin mb-2" />
            <p className="text-sm text-slate-500">上传中...</p>
          </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6">
            <Upload className="w-10 h-10 text-slate-300 mb-3" />
            <p className="text-sm text-slate-500 text-center">{placeholder}</p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenGallery();
              }}
              className="mt-3 text-xs text-emerald-600 hover:text-emerald-700 font-medium"
            >
              从媒体库选择
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showGallery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-6"
            onClick={() => setShowGallery(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-3xl bg-white rounded-2xl shadow-xl max-h-[80vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-900">选择图片</h3>
                <button
                  onClick={() => setShowGallery(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {loadingGallery ? (
                  <div className="flex items-center justify-center py-12">
                    <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
                  </div>
                ) : gallery.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <Image className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="mb-2">媒体库暂无图片</p>
                    <p className="text-xs">请先上传图片到媒体库</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                    {gallery.map((item) => {
                      
                      const imageUrl = item.url.startsWith('http') 
                        ? item.url 
                        : item.url.startsWith('/')
                        ? item.url
                        : `/${item.url}`;
                      
                      
                      const normalizedValue = value 
                        ? (value.startsWith('http') || value.startsWith('/') ? value : `/${value}`)
                        : '';
                      
                      
                      const itemUrlNormalized = item.url.startsWith('http') || item.url.startsWith('/') 
                        ? item.url 
                        : `/${item.url}`;
                      
                      const isSelected = value === item.url || 
                                        normalizedValue === item.url || 
                                        normalizedValue === imageUrl ||
                                        normalizedValue === itemUrlNormalized;
                      
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            onChange(item.url);
                            setShowGallery(false);
                          }}
                          className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all hover:border-emerald-400 ${
                            isSelected
                              ? 'border-emerald-500 ring-2 ring-emerald-200'
                              : 'border-slate-200'
                          }`}
                        >
                          <img
                            src={imageUrl}
                            alt={item.alt || item.filename}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                            }}
                          />
                          {isSelected && (
                            <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                              <Check className="w-8 h-8 text-white drop-shadow-lg" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ImageUpload;

