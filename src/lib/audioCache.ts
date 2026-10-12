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
 */
export function getOnlineAudioUrl(track: Hadith): string {
  // 1. Direct explicit audioUrl if present
  if ((track as any).audioUrl) {
    return (track as any).audioUrl;
  }

  // 2. Direct volume / track audio CDN if hosted
  const volId = track.volume;
  const tId = track.trackId || track.id;
  
  // Custom audio base URL from localStorage if user/admin configured one
  if (typeof window !== 'undefined') {
    const customBase = localStorage.getItem('app_custom_audio_base_url');
    if (customBase) {
      const baseClean = customBase.replace(/\/$/, '');
      return `${baseClean}/${volId}/track_${tId}.mp3`;
    }
  }

  // 3. Fallback to direct mp3 repository pattern or stream
  return `https://raw.githubusercontent.com/mohamedgamal1210/zawaid-audio/main/${volId}/track_${tId}.mp3`;
}

/**
 * Downloads an audio track to the device's internal storage:
 * audio_offline/{volumeId}/track_{trackId}.mp3
 */
export async function downloadAudioTrack(
  volumeId: number | string,
  trackId: number | string,
  onlineUrl?: string,
  onProgress?: (percent: number) => void
): Promise<string> {
  const filePath = getLocalAudioFilePath(volumeId, trackId);
  const targetUrl = onlineUrl || getOnlineAudioUrl({ volume: Number(volumeId), trackId: Number(trackId), id: String(trackId), title: '', videoId: '' });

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
      const downloadResult = await Filesystem.downloadFile({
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
    } catch (nativeErr) {
      console.warn('Filesystem.downloadFile failed, trying fetch fallback:', nativeErr);

      // Fallback: Fetch as ArrayBuffer -> Base64 -> Filesystem.writeFile
      const response = await fetch(targetUrl, { mode: 'cors' });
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

    const response = await fetch(targetUrl, { mode: 'cors' });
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
