import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { Hadith } from '../data';

export const AUDIO_CACHE_NAME = 'riwaq-audio-cache-v1';

/**
 * Returns the standardized relative file path for an offline audio track:
 * audio_offline/{volumeId}/track_{trackId}.mp3
 */
export function getLocalAudioFilePath(volumeId: number | string, trackId: number | string): string {
  const cleanVol = String(volumeId).trim();
  const cleanTrack = String(trackId).trim();
  return `audio_offline/${cleanVol}/track_${cleanTrack}.mp3`;
}

/**
 * Checks if a file exists in the device's internal application data directory.
 * Works seamlessly in Capacitor Native (Directory.Data) and Web (Cache API fallback).
 */
export async function checkLocalFile(filePath: string): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      const stat = await Filesystem.stat({
        path: filePath,
        directory: Directory.Data
      });
      return typeof stat.size === 'number' && stat.size > 0;
    } catch {
      return false;
    }
  } else {
    // Web environment fallback: Check Web Cache
    if (typeof caches === 'undefined') return false;
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const match = await cache.match(filePath);
      return !!match;
    } catch {
      return false;
    }
  }
}

/**
 * Convenience checker using volumeId and trackId
 */
export async function isAudioTrackDownloaded(volumeId: number | string, trackId: number | string): Promise<boolean> {
  const filePath = getLocalAudioFilePath(volumeId, trackId);
  return checkLocalFile(filePath);
}

/**
 * Resolves the playback URI for a downloaded local file.
 * In Capacitor Android: Capacitor.convertFileSrc(fileUri.uri)
 * In Web: URL.createObjectURL(blob)
 */
export async function getLocalAudioPlaybackUri(filePath: string): Promise<string | null> {
  if (Capacitor.isNativePlatform()) {
    try {
      const fileUri = await Filesystem.getUri({
        path: filePath,
        directory: Directory.Data
      });
      return Capacitor.convertFileSrc(fileUri.uri);
    } catch (e) {
      console.warn('Failed to get local file URI:', e);
      return null;
    }
  } else {
    // Web fallback
    if (typeof caches === 'undefined') return null;
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const response = await cache.match(filePath);
      if (response) {
        const blob = await response.blob();
        return URL.createObjectURL(blob);
      }
    } catch (e) {
      console.warn('Failed to get cached audio on web:', e);
    }
    return null;
  }
}

/**
 * Resolves potential online audio URLs for a given Hadith track.
 * Returns null or empty string if no valid direct stream source is configured yet.
 */
export function getOnlineAudioUrl(track: Hadith): string | null {
  // 1. Direct explicit audioUrl if present on the track
  if ((track as any)?.audioUrl && typeof (track as any).audioUrl === 'string' && (track as any).audioUrl.trim().length > 0) {
    return (track as any).audioUrl.trim();
  }

  const volId = track.volume;
  const tId = track.trackId || track.id;

  // 2. Custom audio base URL configured in settings / localStorage
  if (typeof window !== 'undefined') {
    const customBase = localStorage.getItem('app_custom_audio_base_url');
    if (customBase && customBase.trim().startsWith('http')) {
      const baseClean = customBase.trim().replace(/\/$/, '');
      return `${baseClean}/${volId}/track_${tId}.mp3`;
    }
  }

  // 3. Fallback: if audioUrl is not specified or verified, return null to avoid 404
  return null;
}

/**
 * Downloads an audio track to the device's internal storage:
 * audio_offline/{volumeId}/track_{trackId}.mp3
 */
export async function downloadAudioTrack(
  volumeId: number | string,
  trackId: number | string,
  onlineUrl?: string | null,
  onProgress?: (percent: number) => void
): Promise<string> {
  const filePath = getLocalAudioFilePath(volumeId, trackId);
  const targetUrl = (onlineUrl && onlineUrl.trim().length > 0)
    ? onlineUrl.trim()
    : getOnlineAudioUrl({ volume: Number(volumeId), trackId: Number(trackId), id: String(trackId), title: '', videoId: '' });

  // 1. Validation & Logging
  console.log(`[AudioDownload] Initiating download for Vol: ${volumeId}, Track: ${trackId}. Resolved URL:`, targetUrl);

  if (!targetUrl || !targetUrl.startsWith('http')) {
    console.warn(`[AudioDownload] Missing direct audio stream URL for Vol: ${volumeId}, Track: ${trackId}`);
    throw new Error('رابط الصوت المباشر غير متوفر حالياً');
  }

  if (Capacitor.isNativePlatform()) {
    try {
      // 1. Ensure directory exists
      const dirPath = `audio_offline/${volumeId}`;
      try {
        await Filesystem.mkdir({
          path: dirPath,
          directory: Directory.Data,
          recursive: true
        });
      } catch {
        // Directory may already exist
      }

      // 2. Download directly using Filesystem.downloadFile
      await Filesystem.downloadFile({
        url: targetUrl,
        path: filePath,
        directory: Directory.Data,
        recursive: true,
        progress: true
      });

      if (onProgress) onProgress(100);

      const fileUri = await Filesystem.getUri({
        path: filePath,
        directory: Directory.Data
      });

      return Capacitor.convertFileSrc(fileUri.uri);
    } catch (nativeErr: any) {
      console.warn('Filesystem.downloadFile failed, trying fetch fallback:', nativeErr);

      // Fallback: Fetch as ArrayBuffer -> Base64 -> Filesystem.writeFile
      let response: Response;
      try {
        response = await fetch(targetUrl, { mode: 'cors' });
      } catch (fetchErr: any) {
        throw new Error('تعذر الوصول إلى خادم الصوت، يرجى التحقق من الاتصال بالإنترنت');
      }

      if (response.status === 404) {
        throw new Error('رابط الصوت المباشر غير متوفر حالياً');
      }
      if (!response.ok) {
        throw new Error(`تعذر تحميل الملف الصوتي (${response.status})`);
      }

      const blob = await response.blob();
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64 = result.includes(',') ? result.split(',')[1] : result;
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      await Filesystem.writeFile({
        path: filePath,
        data: base64Data,
        directory: Directory.Data,
        recursive: true
      });

      if (onProgress) onProgress(100);

      const fileUri = await Filesystem.getUri({
        path: filePath,
        directory: Directory.Data
      });

      return Capacitor.convertFileSrc(fileUri.uri);
    }
  } else {
    // Web fallback using Cache API
    if (typeof caches === 'undefined') {
      throw new Error('التخزين المحلي غير مدعوم في هذا المتصفح');
    }

    let response: Response;
    try {
      response = await fetch(targetUrl, { mode: 'cors' });
    } catch (fetchErr: any) {
      throw new Error('تعذر الوصول إلى خادم الصوت، يرجى التحقق من الاتصال بالإنترنت');
    }

    if (response.status === 404) {
      throw new Error('رابط الصوت المباشر غير متوفر حالياً');
    }
    if (!response.ok) {
      throw new Error(`تعذر تحميل الملف الصوتي (${response.status})`);
    }

    const cache = await caches.open(AUDIO_CACHE_NAME);
    await cache.put(filePath, response);
    if (onProgress) onProgress(100);

    const cachedRes = await cache.match(filePath);
    if (cachedRes) {
      const blob = await cachedRes.blob();
      return URL.createObjectURL(blob);
    }
    return targetUrl;
  }
}

/**
 * Deletes an offline audio file from the device storage.
 */
export async function deleteLocalAudioTrack(volumeId: number | string, trackId: number | string): Promise<void> {
  const filePath = getLocalAudioFilePath(volumeId, trackId);
  
  if (Capacitor.isNativePlatform()) {
    try {
      await Filesystem.deleteFile({
        path: filePath,
        directory: Directory.Data
      });
    } catch (e) {
      console.warn('Error deleting local audio file:', e);
      throw e;
    }
  } else {
    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(AUDIO_CACHE_NAME);
        await cache.delete(filePath);
      } catch (e) {
        console.warn('Error deleting cached audio on web:', e);
        throw e;
      }
    }
  }
}
