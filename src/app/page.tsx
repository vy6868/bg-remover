'use client';

import { useState, useRef, useCallback } from 'react';
import { removeBackground } from '@imgly/background-removal';

export default function Home() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImage = useCallback(async (file: File) => {
    // Show original image immediately
    const originalUrl = URL.createObjectURL(file);
    setOriginalImage(originalUrl);
    setResultImage(null);
    setIsProcessing(true);
    setProgress(0);

    try {
      const blob = await removeBackground(file, {
        progress: (key: string, current: number, total: number) => {
          if (key === 'compute:inference') {
            setProgress(Math.round((current / total) * 100));
          }
        },
      });

      const resultUrl = URL.createObjectURL(blob);
      setResultImage(resultUrl);
    } catch (error) {
      console.error('Error removing background:', error);
      alert('处理图片时出错，请重试');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImage(file);
    }
  }, [processImage]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      processImage(file);
    }
  }, [processImage]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const downloadResult = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = 'removed-background.png';
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col items-center justify-center p-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-white mb-4">
          🧹 Background Remover
        </h1>
        <p className="text-lg text-purple-200">
          拖拽图片或点击上传，AI 自动去除背景
        </p>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-5xl flex flex-col lg:flex-row gap-8">
        {/* Upload Zone */}
        <div className="flex-1">
          {!originalImage ? (
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={`
                relative h-96 border-3 border-dashed rounded-3xl cursor-pointer
                transition-all duration-300 flex flex-col items-center justify-center gap-6
                ${isDragging 
                  ? 'border-purple-400 bg-purple-500/20 scale-105' 
                  : 'border-purple-400/50 bg-white/5 hover:bg-white/10 hover:border-purple-400'
                }
              `}
            >
              <div className="text-7xl">📤</div>
              <div className="text-center">
                <p className="text-xl text-white font-medium mb-2">
                  拖拽图片到这里
                </p>
                <p className="text-purple-300">
                  或点击选择文件
                </p>
              </div>
              <div className="px-4 py-2 bg-purple-500/30 rounded-full text-purple-200 text-sm">
                支持 PNG, JPG, WebP
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Original Image */}
              <div className="bg-white/5 backdrop-blur rounded-2xl p-4">
                <p className="text-purple-200 text-sm mb-3 font-medium">📷 原图</p>
                <div className="relative h-64 bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl overflow-hidden flex items-center justify-center">
                  <img
                    src={originalImage}
                    alt="Original"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>

              {/* Change Image Button */}
              <button
                onClick={() => {
                  setOriginalImage(null);
                  setResultImage(null);
                }}
                className="w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors"
              >
                选择其他图片
              </button>
            </div>
          )}
        </div>

        {/* Result Zone */}
        <div className="flex-1">
          {isProcessing ? (
            <div className="h-96 bg-white/5 backdrop-blur rounded-3xl border border-purple-400/30 flex flex-col items-center justify-center gap-6">
              <div className="text-6xl animate-pulse">⚡</div>
              <p className="text-xl text-white font-medium">AI 正在去除背景...</p>
              <div className="w-48 h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-purple-300 text-sm">{progress}%</p>
            </div>
          ) : resultImage ? (
            <div className="space-y-4">
              <div className="bg-white/5 backdrop-blur rounded-2xl p-4">
                <p className="text-green-300 text-sm mb-3 font-medium">✅ 结果预览</p>
                <div className="relative h-64 bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl overflow-hidden flex items-center justify-center">
                  <img
                    src={resultImage}
                    alt="Result"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>
              <button
                onClick={downloadResult}
                className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-3 text-lg"
              >
                <span>💾</span>
                <span>下载透明背景图片</span>
              </button>
            </div>
          ) : (
            <div className="h-96 border-2 border-dashed border-purple-400/30 rounded-3xl flex flex-col items-center justify-center gap-4 text-purple-300">
              <div className="text-6xl opacity-50">✨</div>
              <p className="text-lg">处理后的图片将显示在这里</p>
            </div>
          )}
        </div>
      </div>

      {/* Features */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl">
        <div className="bg-white/5 backdrop-blur rounded-2xl p-6 text-center">
          <div className="text-4xl mb-3">🚀</div>
          <h3 className="text-white font-semibold mb-2">快速处理</h3>
          <p className="text-purple-300 text-sm">AI 驱动的背景去除，几秒钟完成</p>
        </div>
        <div className="bg-white/5 backdrop-blur rounded-2xl p-6 text-center">
          <div className="text-4xl mb-3">🔒</div>
          <h3 className="text-white font-semibold mb-2">隐私保护</h3>
          <p className="text-purple-300 text-sm">图片在本地处理，不上传到服务器</p>
        </div>
        <div className="bg-white/5 backdrop-blur rounded-2xl p-6 text-center">
          <div className="text-4xl mb-3">🎯</div>
          <h3 className="text-white font-semibold mb-2">高清质量</h3>
          <p className="text-purple-300 text-sm">保持原始图片的清晰度</p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-purple-400 text-sm">
        Built with ❤️ using Next.js + imgly/background-removal
      </div>
    </div>
  );
}
