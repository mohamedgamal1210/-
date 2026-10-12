import React, { useState, useEffect } from 'react';
import { Download, Check, Loader2, Trash2 } from 'lucide-react';
import { isAudioTrackDownloaded, downloadAudioTrack, deleteLocalAudioTrack, resolveAudioStreamUrl } from '../lib/audioCache';
import { Hadith } from '../data';

interface AudioDownloadControlProps {
  volumeId: number | string;
  track: Hadith;
  variant?: 'dock' | 'list';
  onStatusChange?: (downloaded: boolean) => void;
}

export const AudioDownloadControl: React.FC<AudioDownloadControlProps> = ({
  volumeId,
  track,
  variant = 'dock',
  onStatusChange
}) => {
  const [status, setStatus] = useState<'checking' | 'not_downloaded' | 'downloading' | 'downloaded'>('checking');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);

  const trackId = track.trackId || track.id;

  useEffect(() => {
    let isMounted = true;
    isAudioTrackDownloaded(volumeId, trackId).then((downloaded) => {
      if (isMounted) {
        setStatus(downloaded ? 'downloaded' : 'not_downloaded');
        if (onStatusChange) onStatusChange(downloaded);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [volumeId, trackId]);

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      alert('لا يوجد اتصال بالإنترنت لتحميل المقطع الصوتي');
      return;
    }

    setStatus('downloading');
    setDownloadProgress(0);

    try {
      const streamUrl = await resolveAudioStreamUrl(track, volumeId);
      await downloadAudioTrack(volumeId, trackId, streamUrl, (p) => {
        setDownloadProgress(p);
      }, track);
      setStatus('downloaded');
      if (onStatusChange) onStatusChange(true);
    } catch (err: any) {
      console.error('Download audio track error:', err);
      setStatus('not_downloaded');
      alert(err?.message || 'تعذر تحميل المقطع الصوتي، يرجى المحاولة لاحقاً');
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    setStatus('checking');
    try {
      await deleteLocalAudioTrack(volumeId, trackId);
      setStatus('not_downloaded');
      setShowDeleteConfirm(false);
      if (onStatusChange) onStatusChange(false);
    } catch (err) {
      console.error('Delete audio error:', err);
      setStatus('downloaded');
    }
  };

  if (status === 'checking') {
    return null;
  }

  // Downloading State
  if (status === 'downloading') {
    return (
      <div 
        onClick={(e) => e.stopPropagation()} 
        className={`flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] ${
          variant === 'dock' ? 'bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20' : ''
        }`}
        title="جارِ تحميل المقطع في ذاكرة الهاتف..."
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
        <span className="hidden sm:inline">تحميل...</span>
      </div>
    );
  }

  // Downloaded Offline State
  if (status === 'downloaded') {
    if (showDeleteConfirm) {
      return (
        <button
          type="button"
          onClick={handleDelete}
          onMouseLeave={() => setShowDeleteConfirm(false)}
          className="flex items-center gap-1 text-red-600 dark:text-red-400 bg-red-50 hover:bg-red-100 dark:bg-red-500/15 dark:hover:bg-red-500/25 px-1.5 py-0.5 rounded-md text-[10px] font-bold border border-red-500/30 transition-colors cursor-pointer shrink-0"
          title="حذف المقطع الصوتي من ذاكرة الهاتف"
        >
          <Trash2 className="w-3 h-3 shrink-0" />
          <span>حذف الصوت</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setShowDeleteConfirm(true);
        }}
        className={`flex items-center gap-1 text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 px-1.5 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer shrink-0 ${
          variant === 'dock' ? 'shadow-xs' : ''
        }`}
        title="المقطع الصوتي متاح بدون إنترنت 100% (انقر لحذفه)"
      >
        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span className="text-[10px]">أوفلاين</span>
      </button>
    );
  }

  // Not Downloaded State
  if (variant === 'dock') {
    return (
      <button
        type="button"
        onClick={handleDownload}
        className="flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 bg-slate-200/80 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/15 px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer shrink-0"
        title="تنزيل المقطع الصوتي ليعمل بدون إنترنت (Offline)"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">تحميل أوفلاين</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="flex items-center gap-1 text-slate-500 dark:text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 px-1.5 py-0.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer shrink-0"
      title="تنزيل المقطع الصوتي للعمل بدون نت"
    >
      <Download className="w-3 h-3 shrink-0" />
      <span>تحميل</span>
    </button>
  );
};
