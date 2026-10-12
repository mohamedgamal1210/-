import React, { useState, useEffect } from 'react';
import { Download, Check, Loader2, Trash2 } from 'lucide-react';
import { isDownloaded, downloadPDF, deletePDF } from '../lib/pdfCache';

interface DownloadControlProps {
  url: string;
  onOpenVolumeOptions?: () => void;
}

export const DownloadControl: React.FC<DownloadControlProps> = ({ url, onOpenVolumeOptions }) => {
  const [status, setStatus] = useState<'checking' | 'not_downloaded' | 'downloading' | 'downloaded'>('checking');
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    let active = true;
    isDownloaded(url).then(downloaded => {
      if (active) setStatus(downloaded ? 'downloaded' : 'not_downloaded');
    });
    return () => { active = false; };
  }, [url]);

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      alert('الكتاب غير متاح أوفلاين، يرجى الاتصال بالإنترنت أولاً لتحميله');
      return;
    }
    setStatus('downloading');
    try {
      await downloadPDF(url);
      setStatus('downloaded');
    } catch (err) {
      console.error(err);
      setStatus('not_downloaded');
      alert('فشل التحميل، يرجى المحاولة مرة أخرى.');
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setStatus('checking');
    try {
      await deletePDF(url);
      setStatus('not_downloaded');
      setShowDelete(false);
    } catch (err) {
      console.error(err);
      setStatus('downloaded');
    }
  };

  if (status === 'checking') return null;

  if (status === 'downloading') {
    return (
      <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400" title="جارِ التحميل...">
        <Loader2 className="w-4 h-4 animate-spin" />
      </div>
    );
  }

  if (status === 'downloaded') {
    if (showDelete) {
      return (
        <button
          onClick={handleDelete}
          className="flex items-center gap-1 text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 px-2 py-1 rounded-md transition-colors cursor-pointer"
          title="حذف الكتاب من الجهاز"
          onMouseLeave={() => setShowDelete(false)}
        >
          <Trash2 className="w-4 h-4" />
          <span className="text-[10px] font-bold">حذف</span>
        </button>
      );
    }

    return (
      <button
        onClick={(e) => { e.stopPropagation(); setShowDelete(true); }}
        className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 px-2 py-1 rounded-md transition-colors cursor-pointer"
        title="متاح بدون نت (اضغط للحذف)"
      >
        <Check className="w-4 h-4" />
        <span className="text-[10px] font-bold">أوفلاين</span>
      </button>
    );
  }

  return (
    <button
      onClick={(e) => {
        if (onOpenVolumeOptions) {
          e.stopPropagation();
          onOpenVolumeOptions();
        } else {
          handleDownload(e);
        }
      }}
      className="flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-[#1c4b38] dark:hover:text-emerald-400 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 px-2 py-1 rounded-md transition-colors cursor-pointer"
      title="تحميل أوفلاين (PDF / الصوت)"
    >
      <Download className="w-4 h-4" />
      <span className="text-[10px] font-bold">تحميل</span>
    </button>
  );
};
