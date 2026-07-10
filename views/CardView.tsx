import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Form, Input, Space, Spin, Typography, Upload } from 'antd';
import type { RcFile } from 'antd/es/upload';
import 'antd/dist/reset.css';
import { assetUrl } from '../utils/urlHelper';

const { Text } = Typography;

interface CardFormValues {
  avatar: string;
  name: string;
  type: string;
  desc: string;
  id: string;
}

const CARD_BACKGROUND_SRC = assetUrl('card/front.png');
const CARD_BACK_SRC = assetUrl('card/back.png');
const CARD_SERVER_BASE_URL = (
  import.meta.env.VITE_CARD_SERVER_URL || 'https://lifurry-api.dev.fmoe.cn'
).replace(/\/$/, '');

/** 打印物理尺寸与 raster 密度（与常见证卡打印机规格对齐） */
const PRINT_WIDTH_MM = 86;
const PRINT_HEIGHT_MM = 54;
const PRINT_DPI = 600;

const mmToPxAtDpi = (mm: number, dpi: number) => Math.round((mm / 25.4) * dpi);

const canvasScaledToDataUrl = (source: HTMLCanvasElement, w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('无法创建画布上下文');
  ctx.drawImage(source, 0, 0, w, h);
  return c.toDataURL('image/png');
};

const imageSrcScaledToDataUrl = (src: string, w: number, h: number) =>
  new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) {
        reject(new Error('无法创建画布上下文'));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('背面图加载失败'));
    img.src = src;
  });

const buildPrintSideDataUrls = async (sourceCanvas: HTMLCanvasElement) => {
  const pw = mmToPxAtDpi(PRINT_WIDTH_MM, PRINT_DPI);
  const ph = mmToPxAtDpi(PRINT_HEIGHT_MM, PRINT_DPI);
  const frontData = canvasScaledToDataUrl(sourceCanvas, pw, ph);
  const backData = await imageSrcScaledToDataUrl(CARD_BACK_SRC, pw, ph);
  return { frontData, backData };
};

/** @returns 是否成功打开打印窗口 */
const openHtmlPrintWindow = (html: string) => {
  const win = window.open('', '_blank');
  if (!win) return false;
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
  const doPrint = () => {
    try {
      win.print();
    } finally {
      win.addEventListener('afterprint', () => win.close(), { once: true });
    }
  };
  if (win.document.readyState === 'complete') {
    setTimeout(doPrint, 100);
  } else {
    win.addEventListener('load', () => setTimeout(doPrint, 100), { once: true });
  }
  return true;
};

const defaultValues: CardFormValues = {
  avatar: '',
  name: '',
  type: '',
  desc: '',
  id: '',
};

const resolveAvatarSrc = (value: string) => {
  if (!value) return '';
  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('data:') ||
    value.startsWith('blob:') ||
    value.startsWith('/')
  ) {
    return value;
  }
  return assetUrl(`card/${value}`);
};

const limitToChars = (value: string, maxChars: number) => Array.from(value).slice(0, maxChars).join('');
const shouldPersistAvatarParam = (avatar: string) =>
  Boolean(avatar) && !avatar.startsWith('data:') && avatar.length < 1500;

const CardView: React.FC = () => {
  const [form] = Form.useForm<CardFormValues>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [values, setValues] = useState<CardFormValues>(defaultValues);
  const [avatarUploadError, setAvatarUploadError] = useState<string>('');
  const [feishuAvatarUrl, setFeishuAvatarUrl] = useState<string>('');
  const [feishuLoading, setFeishuLoading] = useState(false);

  const queryDefaults = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      avatar: params.get('avatar') || '',
      name: params.get('name') || '',
      type: params.get('type') || '',
      desc: params.get('desc') || '',
      id: params.get('id') || '',
    };
  }, []);
  const feishuAvatarFileName = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('feishu-avatar') || '';
  }, []);

  useEffect(() => {
    form.setFieldsValue(queryDefaults);
    setValues(queryDefaults);
  }, [form, queryDefaults]);

  useEffect(() => {
    if (!feishuAvatarFileName) {
      setFeishuLoading(false);
      return;
    }
    let cancelled = false;

    const loadFeishuAvatar = async () => {
      setFeishuLoading(true);
      try {
        const response = await fetch(
          `${CARD_SERVER_BASE_URL}/avatar-url?filename=${encodeURIComponent(feishuAvatarFileName)}`
        );
        if (!response.ok) {
          throw new Error(`request failed: ${response.status}`);
        }
        const payload = await response.json();
        const resolvedUrl = payload?.fileToken
          ? `${CARD_SERVER_BASE_URL}/feishu-file/${encodeURIComponent(payload.fileToken)}`
          : payload?.url;
        if (!resolvedUrl || cancelled) return;

        form.setFieldValue('avatar', resolvedUrl);
        setValues((prev) => ({ ...prev, avatar: resolvedUrl }));
        setFeishuAvatarUrl(resolvedUrl);
        setAvatarUploadError('');
      } catch {
        if (cancelled) return;
        setFeishuAvatarUrl('');
        setAvatarUploadError('飞书头像读取失败，请检查 card-server 服务与文件名。');
      } finally {
        if (!cancelled) setFeishuLoading(false);
      }
    };

    loadFeishuAvatar();
    return () => {
      cancelled = true;
    };
  }, [feishuAvatarFileName, form]);

  const drawCard = useCallback(async (nextValues: CardFormValues) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bg = new Image();
    bg.src = CARD_BACKGROUND_SRC;
    bg.crossOrigin = 'anonymous';

    await new Promise<void>((resolve, reject) => {
      bg.onload = () => resolve();
      bg.onerror = () => reject(new Error('背景图加载失败'));
    }).catch(() => undefined);

    if (!bg.width || !bg.height) return;

    canvas.width = bg.width;
    canvas.height = bg.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bg, 0, 0, bg.width, bg.height);

    // Ensure custom font is loaded before drawing text.
    if (document.fonts?.load) {
      await Promise.all([
        document.fonts.load('700 36px "NanoByongGyeHei"'),
        document.fonts.load('500 30px "NanoByongGyeHei"'),
        document.fonts.load('500 28px "Source Han Sans CN"'),
      ]).catch(() => undefined);
    }

    const avatarW = Math.round(bg.height * 0.495);
    const avatarH = Math.round(bg.height * 0.495);
    const avatarX = Math.round(bg.width * 0.064);
    const avatarY = Math.round(bg.height * 0.238);

    const avatarSrc = resolveAvatarSrc(nextValues.avatar);
    if (avatarSrc) {
      const avatar = new Image();
      avatar.src = avatarSrc;
      avatar.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        avatar.onload = () => resolve();
        avatar.onerror = () => reject(new Error('头像加载失败'));
      }).catch(() => undefined);

      if (avatar.width && avatar.height) {
        const sourceRatio = avatar.width / avatar.height;
        const targetRatio = avatarW / avatarH;
        let sx = 0;
        let sy = 0;
        let sWidth = avatar.width;
        let sHeight = avatar.height;

        if (sourceRatio > targetRatio) {
          sWidth = avatar.height * targetRatio;
          sx = (avatar.width - sWidth) / 2;
        } else {
          sHeight = avatar.width / targetRatio;
          sy = (avatar.height - sHeight) / 2;
        }

        ctx.drawImage(avatar, sx, sy, sWidth, sHeight, avatarX, avatarY, avatarW, avatarH);
      }
    }

    const drawText = (
      text: string,
      x: number,
      y: number,
      fontSize: number,
      maxWidth: number,
      align: CanvasTextAlign = 'left',
      bold = false,
      fontFamily = '"NanoByongGyeHei", "Noto Sans SC", sans-serif',
      allowEllipsis = true,
      maxLines = 1,
      shrinkToFit = true,
      anchor: 'middle' | 'top' = 'middle'
    ) => {
      if (!text) return;
      ctx.textAlign = align;
      ctx.textBaseline = anchor === 'top' ? 'top' : 'middle';
      ctx.fillStyle = '#111111';
      let adaptiveFontSize = fontSize;
      ctx.font = `${bold ? '700' : '400'} ${adaptiveFontSize}px ${fontFamily}`;

      if (shrinkToFit) {
        while (ctx.measureText(text).width > maxWidth && adaptiveFontSize > 10) {
          adaptiveFontSize -= 1;
          ctx.font = `${bold ? '700' : '400'} ${adaptiveFontSize}px ${fontFamily}`;
        }
      }

      const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
      let lines: string[] = [];
      let truncated = false;

      for (let p = 0; p < paragraphs.length; p += 1) {
        const paragraph = paragraphs[p];
        if (paragraph.length === 0) {
          lines.push('');
          if (lines.length >= maxLines) {
            truncated = p < paragraphs.length - 1;
            break;
          }
          continue;
        }

        let current = '';
        for (const ch of Array.from(paragraph)) {
          const candidate = `${current}${ch}`;
          if (ctx.measureText(candidate).width <= maxWidth || current.length === 0) {
            current = candidate;
          } else {
            lines.push(current);
            current = ch;
            if (lines.length >= maxLines) {
              truncated = true;
              break;
            }
          }
        }

        if (truncated) break;
        if (current.length > 0) {
          lines.push(current);
          if (lines.length >= maxLines && p < paragraphs.length - 1) {
            truncated = true;
            break;
          }
        }
      }

      if (lines.length === 0) return;
      if (lines.length > maxLines) {
        lines = lines.slice(0, maxLines);
        truncated = true;
      }

      if (allowEllipsis && truncated) {
        let lastLine = lines[lines.length - 1];
        const ellipsis = '…';
        while (lastLine.length > 0 && ctx.measureText(`${lastLine}${ellipsis}`).width > maxWidth) {
          lastLine = lastLine.slice(0, -1);
        }
        lines[lines.length - 1] = `${lastLine}${ellipsis}`;
      }

      const lineHeight = Math.round(adaptiveFontSize * 1.2);
      const startY = anchor === 'top' ? y : y - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, index) => {
        ctx.fillText(line, x, startY + index * lineHeight);
      });
    };

    const nameX = Math.round(bg.width * 0.569);
    const nameY = Math.round(bg.height * 0.278);
    const typeX = Math.round(bg.width * 0.569);
    const typeY = Math.round(bg.height * 0.421);
    const idX = avatarX;
    const idY = Math.round(bg.height * 0.895);
    const descX = Math.round(bg.width * 0.405);
    const descY = Math.round(bg.height * 0.631);
    const descMaxW = Math.round(bg.width - descX - bg.width * 0.028);

    drawText(nextValues.name, nameX, nameY, Math.round(bg.width * 0.06), Math.round(bg.width * 0.22), 'left', false);
    drawText(limitToChars(nextValues.type, 10), typeX, typeY, Math.round(bg.width * 0.06), Math.round(bg.width * 0.2), 'left', false);
    const idDisplay = nextValues.id?.trim() ? `NO.${nextValues.id.trim()}` : '';
    drawText(idDisplay, idX, idY, Math.round(bg.width * 0.04), Math.round(avatarW * 1.05), 'left', false, '"NanoByongGyeHei", "Noto Sans SC", sans-serif', false);
    drawText(
      nextValues.desc,
      descX,
      descY,
      Math.round(bg.width * 0.032),
      descMaxW,
      'left',
      false,
      '"Source Han Sans CN", "Source Han Sans SC", "Noto Sans SC", sans-serif',
      true,
      3,
      false,
      'top'
    );
  }, []);

  useEffect(() => {
    drawCard(values);
  }, [drawCard, values]);

  const updateSearchParams = (nextValues: CardFormValues) => {
    const params = new URLSearchParams(window.location.search);
    if (shouldPersistAvatarParam(nextValues.avatar)) params.set('avatar', nextValues.avatar); else params.delete('avatar');
    if (nextValues.name) params.set('name', nextValues.name); else params.delete('name');
    if (nextValues.type) params.set('type', nextValues.type); else params.delete('type');
    if (nextValues.desc) params.set('desc', nextValues.desc); else params.delete('desc');
    if (nextValues.id) params.set('id', nextValues.id); else params.delete('id');
    const nextUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  };

  const onValuesChange = (_: unknown, allValues: CardFormValues) => {
    const nextValues = allValues;
    setValues(nextValues);
    updateSearchParams(nextValues);
  };

  const handleAvatarUpload = async (file: RcFile) => {
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('文件读取失败'));
        reader.readAsDataURL(file);
      });
      form.setFieldValue('avatar', dataUrl);
      const nextValues = { ...form.getFieldsValue(), avatar: dataUrl };
      setValues(nextValues);
      updateSearchParams(nextValues);
      setAvatarUploadError('');
    } catch {
      setAvatarUploadError('头像上传失败，请重试。');
    }
    return false;
  };

  const handleReset = () => {
    form.setFieldsValue(defaultValues);
    setValues(defaultValues);
    setFeishuAvatarUrl('');
    setFeishuLoading(false);
    window.history.replaceState(null, '', window.location.pathname);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.width || !canvas.height) {
      setAvatarUploadError('当前没有可下载的胸牌预览。');
      return;
    }

    const triggerDownload = (dataUrl: string) => {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `badge-${values.id || 'preview'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (!blob) {
          setAvatarUploadError('图片导出失败，请重试。');
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `badge-${values.id || 'preview'}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }, 'image/png');
      return;
    }

    triggerDownload(canvas.toDataURL('image/png'));
  };

  const handlePrint = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.width || !canvas.height) {
      setAvatarUploadError('当前没有可打印的胸牌预览。');
      return;
    }

    setAvatarUploadError('');

    try {
      const { frontData, backData } = await buildPrintSideDataUrls(canvas);

      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>胸牌打印</title>
<style>
  @page { size: ${PRINT_WIDTH_MM}mm ${PRINT_HEIGHT_MM}mm; margin: 0; }
  html, body { margin: 0; padding: 0; }
  .sheet {
    width: ${PRINT_WIDTH_MM}mm;
    height: ${PRINT_HEIGHT_MM}mm;
    margin: 0;
    padding: 0;
    page-break-after: always;
    break-after: page;
    box-sizing: border-box;
    overflow: hidden;
  }
  .sheet:last-of-type { page-break-after: auto; break-after: auto; }
  img {
    width: ${PRINT_WIDTH_MM}mm;
    height: ${PRINT_HEIGHT_MM}mm;
    display: block;
    object-fit: fill;
  }
</style></head><body>
<div class="sheet"><img src="${frontData}" alt="front" /></div>
<div class="sheet"><img src="${backData}" alt="back" /></div>
</body></html>`;

      if (!openHtmlPrintWindow(html)) {
        setAvatarUploadError('请允许弹出窗口后再试打印。');
      }
    } catch {
      setAvatarUploadError('打印准备失败：可能是跨域导致画布无法导出，或背面图无法加载。');
    }
  };

  const handleTestPrintA4 = async () => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.width || !canvas.height) {
      setAvatarUploadError('当前没有可打印的胸牌预览。');
      return;
    }

    setAvatarUploadError('');

    try {
      const { frontData, backData } = await buildPrintSideDataUrls(canvas);

      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>胸牌测试打印 A4</title>
<style>
  @page { size: A4; margin: 24mm 22mm; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: system-ui, sans-serif;
    padding: 10mm 12mm;
  }
  .block { margin-bottom: 16mm; }
  .block:last-child { margin-bottom: 0; }
  .label { font-size: 10pt; color: #333; margin-bottom: 4mm; }
  .card-wrap {
    width: ${PRINT_WIDTH_MM}mm;
    height: ${PRINT_HEIGHT_MM}mm;
    border: 0.35mm solid #000;
    box-sizing: border-box;
    overflow: hidden;
    line-height: 0;
  }
  .card-wrap img {
    width: 100%;
    height: 100%;
    display: block;
    object-fit: fill;
  }
</style></head><body>
  <div class="block">
    <div class="label">正面（物理 ${PRINT_WIDTH_MM}×${PRINT_HEIGHT_MM} mm · ${PRINT_DPI} dpi）</div>
    <div class="card-wrap"><img src="${frontData}" alt="front" /></div>
  </div>
  <div class="block">
    <div class="label">背面（物理 ${PRINT_WIDTH_MM}×${PRINT_HEIGHT_MM} mm）</div>
    <div class="card-wrap"><img src="${backData}" alt="back" /></div>
  </div>
</body></html>`;

      if (!openHtmlPrintWindow(html)) {
        setAvatarUploadError('请允许弹出窗口后再试打印。');
      }
    } catch {
      setAvatarUploadError('打印准备失败：可能是跨域导致画布无法导出，或背面图无法加载。');
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[#df6d0a] mb-6">胸卡生成器</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-xl border border-black/10 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">参数表单</h2>
          <Space direction="vertical" size={16} className="w-full">
            <Form<CardFormValues>
              layout="vertical"
              form={form}
              initialValues={defaultValues}
              onValuesChange={onValuesChange}
            >
              <Form.Item label="头像地址" name="avatar" extra="支持绝对地址、/card/下文件名，或上传本地图片">
                <Input placeholder="例如：image.png 或 https://example.com/avatar.jpg" />
              </Form.Item>

              <Upload beforeUpload={handleAvatarUpload} showUploadList={false} accept="image/*">
                <Button>上传本地头像</Button>
              </Upload>

              <Form.Item label="名字" name="name" className="mt-4">
                <Input placeholder="例如：哞菇" />
              </Form.Item>

              <Form.Item label="种族" name="type">
                <Input placeholder="例如：机械猫" />
              </Form.Item>

              <Form.Item label="个性签名" name="desc">
                <Input.TextArea rows={3} placeholder="例如：你好！你好！你好！" />
              </Form.Item>

              <Form.Item label="卡片编号" name="id">
                <Input placeholder="例如：0000001" />
              </Form.Item>
            </Form>

            {avatarUploadError ? <Alert type="error" showIcon message={avatarUploadError} /> : null}

            {feishuAvatarFileName && feishuLoading ? (
              <Alert type="info" showIcon message="正在从飞书读取头像，请稍候…" />
            ) : null}

            <Text type="secondary">
              直接访问示例：`/card?avatar=image.png&name=哞菇&type=机械猫&desc=你好！你好！你好！&id=0000001`
            </Text>

            <Button onClick={handleReset}>重置</Button>
          </Space>
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-5 shadow-sm">
          <Spin spinning={feishuLoading} tip="正在从飞书读取头像…">
            <h2 className="text-lg font-semibold mb-4">预览图</h2>
            <div className="flex justify-center">
              <canvas
                ref={canvasRef}
                className="w-full max-w-[560px] h-auto rounded-lg border border-black/5 bg-[#faf8f3]"
              />
            </div>
            <Space className="mt-4" wrap>
              <Button onClick={handleDownload}>下载胸牌图片</Button>
              <Button type="primary" onClick={() => void handlePrint()}>
                打印正反面（86×54mm · 600dpi）
              </Button>
              <Button onClick={() => void handleTestPrintA4()}>测试打印（A4 · 图上仍为 86×54mm）</Button>
            </Space>
            {feishuAvatarUrl ? (
              <div className="mt-5">
                <h3 className="text-sm font-medium text-zinc-700 mb-2">飞书头像原图</h3>
                <img
                  src={feishuAvatarUrl}
                  alt="feishu-avatar"
                  className="w-full max-w-[260px] h-auto rounded-md border border-black/10 bg-white"
                />
              </div>
            ) : null}
          </Spin>
        </div>
      </div>
    </section>
  );
};

export default CardView;
