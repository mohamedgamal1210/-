import React, { useState, useEffect } from 'react';
import { Download, FileText, Music, Check, Loader2, X, AlertCircle } from 'lucide-react';
import { isDownloaded, downloadPDF } from '../lib/pdfCache';
import { isAudioTrackDownloaded, downloadAudioTrack, resolveAudioStreamUrl } from '../lib/audioCache';
import { loadBookContentAndAudio } from '../DynamicFetcher';
import { Hadith } from '../data';

interface VolumeDownloadModalProps {
  volumeId: number;
  volumeName: string;
  pdfUrl: string;
  isOpen: boolean;
  onClose: () => void;
}

export const VolumeDownloadModal: React.FC<VolumeDownloadModalProps> = ({
  volumeId,
  volumeName,
  pdfUrl,
  isOpen,
  onClose
}) => {
  const [pdfDownloaded, setPdfDownloaded] = useState<boolean>(false);
  const [pdfDownloading, setPdfDownloading] = useState<boolean>(false);

  const [tracks, setTracks] = useState<Hadith[]>([]);
  const [downloadedCount, setDownloadedCount] = useState<number>(0);
  const [isAudioDownloading, setIsAudioDownloading] = useState<boolean>(false);
  const [audioProgressText, setAudioProgressText] = useState<string>('');
  const [isLoadingTracks, setIsLoadingTracks] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load tracks info & current status when modal opens
  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);

    // Check PDF status
    isDownloaded(pdfUrl).then(setPdfDownloaded);

    // Load volume tracks and count how many are downloaded
    setIsLoadingTracks(true);
    loadBookContentAndAudio(volumeId)
      .then(async (loadedTracks) => {
        setTracks(loadedTracks);
        let count = 0;
        for (const t of loadedTracks) {
          const tId = t.trackId || t.id;
          const isDl = await isAudioTrackDownloaded(volumeId, tId);
          if (isDl) count++;
        }
        setDownloadedCount(count);
      })
      .catch((err) => {
        console.warn('Error loading volume tracks:', err);
      })
      .finally(() => {
        setIsLoadingTracks(false);
      });
  }, [isOpen, volumeId, pdfUrl]);

  if (!isOpen) return null;

  // Handle PDF download
  const handleDownloadPdf = async () => {
    if (pdfDownloaded || pdfDownloading) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      alert('لا يوجد اتصال بالإنترنت لتحميل ملف الـ PDF');
      return;
    }

    setPdfDownloading(true);
    setErrorMessage(null);
    try {
      await downloadPDF(pdfUrl);
      setPdfDownloaded(true);
    } catch (err: any) {
      console.error('Download PDF error:', err);
      setErrorMessage('تعذر تحميل ملف الـ PDF، يرجى المحاولة لاحقاً');
    } finally {
      setPdfDownloading(false);
    }
  };

  // Handle Batch Audio Download
  const handleDownloadAllAudio = async () => {
    if (isAudioDownloading) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      alert('لا يوجد اتصال بالإنترنت لتحميل الفهرس الصوتي');
      return;
    }

    if (tracks.length === 0) {
      setErrorMessage('لا توجد مقاطع صوتية معرفة في هذا المجلد');
      return;
    }

    setIsAudioDownloading(true);
    setErrorMessage(null);

    let trackList = tracks;
    if (trackList.length === 0) {
      setIsLoadingTracks(true);
      try {
        trackList = await loadBookContentAndAudio(volumeId);
        setTracks(trackList);
      } catch (err) {
        console.warn('Could not load volume tracks:', err);
      } finally {
        setIsLoadingTracks(false);
      }
    }

    if (trackList.length === 0) {
      setErrorMessage('لا توجد مقاطع صوتية معرفة في هذا المجلد');
      return;
    }

    setIsAudioDownloading(true);
    setErrorMessage(null);

    let completed = downloadedCount;
    let failedCount = 0;

    for (let i = 0; i < trackList.length; i++) {
      const track = trackList[i];
      const tId = track.trackId || track.id;

      // Skip if already downloaded
      const alreadyDownloaded = await isAudioTrackDownloaded(volumeId, tId);
      if (alreadyDownloaded) {
        continue;
      }

      setAudioProgressText(`جارِ تحميل المقطع ${i + 1} من ${trackList.length}...`);

      try {
        const streamUrl = await resolveAudioStreamUrl(track, volumeId);
        await downloadAudioTrack(volumeId, tId, streamUrl, undefined, track);
        completed++;
        setDownloadedCount(completed);
      } catch (err: any) {
        console.warn(`Failed to download track ${tId}:`, err);
        failedCount++;
      }
    }

    setIsAudioDownloading(false);
    setAudioProgressText('');

    if (failedCount > 0) {
      setErrorMessage(`اكتمل التحميل مع تعذر تنزيل ${failedCount} مقطع.`);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
      dir="rtl"
    >
      <div 
        className="w-full max-w-md bg-white dark:bg-[#152238] border border-slate-200 dark:border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
          <div>
            <h3 className="text-base sm:text-lg font-kufi font-bold text-[#1c4b38] dark:text-emerald-400">
              خيارات تحميل {volumeName}
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-amiri mt-0.5">
              اختر نوع المحتوى الذي ترغب في حفظه للعمل أوفلاين بدون نت
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error / Info message */}
        {errorMessage && (
          <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-xs text-amber-700 dark:text-amber-300 font-amiri">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{errorMessage}</p>
          </div>
        )}

        {/* Option 1: PDF Download */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-kufi font-bold text-slate-800 dark:text-slate-100">
                تحميل كتاب الـ PDF
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-amiri truncate">
                {pdfDownloaded ? 'الكتاب محفوظ ومتاح بالكامل بدون إنترنت' : 'حفظ صفحات الكتاب للقراءة بدون إنترنت'}
              </div>
            </div>
          </div>

          <div className="shrink-0">
            {pdfDownloaded ? (
              <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 px-3 py-1.5 rounded-xl text-xs font-bold border border-emerald-500/30">
                <Check className="w-3.5 h-3.5" />
                <span>محمّل</span>
              </div>
            ) : pdfDownloading ? (
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-white/10">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>تحميل...</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex items-center gap-1.5 bg-[#1c4b38] hover:bg-[#14392a] text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل PDF</span>
              </button>
            )}
          </div>
        </div>

        {/* Option 2: Full Audio Index Download */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Music className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-kufi font-bold text-slate-800 dark:text-slate-100">
                  تحميل الصوت كاملاً
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-amiri">
                  {isLoadingTracks ? (
                    'جارِ استرجاع مقاطع الفهرس الصوتي...'
                  ) : tracks.length > 0 ? (
                    `تم تحميل ${downloadedCount} من أصل ${tracks.length} مقطع صوتي`
                  ) : (
                    'لا يوجد فهرس صوتي مرتبط بهذا المجلد'
                  )}
                </div>
              </div>
            </div>

            <div className="shrink-0">
              {tracks.length > 0 && downloadedCount === tracks.length ? (
                <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 bg-emerald-500/15 px-3 py-1.5 rounded-xl text-xs font-bold border border-emerald-500/30">
                  <Check className="w-3.5 h-3.5" />
                  <span>محمّل كاملاً</span>
                </div>
              ) : isAudioDownloading ? (
                <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-white/10">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>جارِ التحميل</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={tracks.length === 0 || isLoadingTracks}
                  onClick={handleDownloadAllAudio}
                  className="flex items-center gap-1.5 bg-[#1c4b38] hover:bg-[#14392a] disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تحميل الصوت</span>
                </button>
              )}
            </div>
          </div>

          {isAudioDownloading && (
            <div className="space-y-1.5 pt-2 border-t border-slate-200/50 dark:border-white/5">
              <div className="flex justify-between items-center text-[11px] font-amiri text-slate-600 dark:text-gray-300">
                <span>{audioProgressText}</span>
                <span className="font-mono font-bold">
                  {tracks.length > 0 ? Math.round((downloadedCount / tracks.length) * 100) : 0}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                  style={{ width: `${tracks.length > 0 ? Math.round((downloadedCount / tracks.length) * 100) : 0}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-amiri font-bold text-slate-600 hover:text-slate-800 dark:text-gray-300 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 transition-colors cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
