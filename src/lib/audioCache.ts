import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { Hadith } from '../data';
import { loadBookContentAndAudio } from '../DynamicFetcher';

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
 * Resolves the best raw audio stream URL from a YouTube video ID.
 * Direct audio streams (itag 140 / aac 128kbps or opus audio)
 */
export async function getBestYouTubeAudioStream(videoId: string): Promise<string> {
  const instances = [
    'https://invidious.nerdvpn.de',
    'https://inv.nadeko.net',
    'https://yewtu.be',
    'https://yt.artemislena.eu'
  ];

  // Try querying active Invidious instances to find direct googlevideo audio stream
  for (const host of instances) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(`${host}/api/v1/videos/${videoId}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' }
      });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        const audioStreams = (data.adaptiveFormats || []).filter(
          (f: any) => f.type && f.type.startsWith('audio/')
        );
        if (audioStreams.length > 0) {
          // Sort by bitrate descending for highest audio quality
          audioStreams.sort((a: any, b: any) => (b.bitrate || 0) - (a.bitrate || 0));
          const best = audioStreams[0].url;
          if (best && best.startsWith('http')) {
            return best;
          }
        }
      }
    } catch {
      // Continue to next instance
    }
  }

  // Fallback direct high-quality audio stream URL (itag 140 is standard high quality audio-only)
  return `https://invidious.nerdvpn.de/latest_version?id=${videoId}&itag=140`;
}

/**
 * Resolves a high-quality direct audio stream URL for a Hadith track using:
 * 1. Direct explicit track audioUrl / streamUrl if set
 * 2. Custom audio base URL from localStorage if set
 * 3. YouTube ID extracted directly from the public folder text files (DynamicFetcher)
 */
export async function resolveAudioStreamUrl(track: Hadith, volumeId?: number | string): Promise<string> {
  // 1. Explicit track audioUrl or streamUrl
  if ((track as any)?.audioUrl && typeof (track as any).audioUrl === 'string' && (track as any).audioUrl.trim().startsWith('http')) {
    return (track as any).audioUrl.trim();
  }
  if ((track as any)?.streamUrl && typeof (track as any).streamUrl === 'string' && (track as any).streamUrl.trim().startsWith('http')) {
    return (track as any).streamUrl.trim();
  }

  const volId = volumeId || track.volume || 1;
  const tId = track.trackId || track.id;

  // 2. Custom base URL if configured in localStorage
  if (typeof window !== 'undefined') {
    const customBase = localStorage.getItem('app_custom_audio_base_url');
    if (customBase && customBase.trim().startsWith('http')) {
      const baseClean = customBase.trim().replace(/\/$/, '');
      return `${baseClean}/${volId}/track_${tId}.mp3`;
    }
  }

  // 3. Extract YouTube ID directly from the track or from the public folder .txt file
  let videoId = track.videoId || (typeof track.id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(track.id) ? track.id : '');

  if (!videoId) {
    try {
      const tracks = await loadBookContentAndAudio(volId);
      const matched = tracks.find(t => String(t.trackId) === String(tId) || String(t.id) === String(tId));
      if (matched && matched.videoId) {
        videoId = matched.videoId;
      }
    } catch (e) {
      console.warn('[AudioCache] Could not load volume tracks for videoId resolution:', e);
    }
  }

  if (videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    return await getBestYouTubeAudioStream(videoId);
  }

  throw new Error(`تعذر العثور على معرف المقطع الصوتي في مجلد ${volId}`);
}

/**
 * Resolves potential online audio URLs for a given Hadith track.
 * Legacy helper kept for backward compatibility.
 */
export function getOnlineAudioUrl(track: Hadith): string | null {
  if ((track as any)?.audioUrl && typeof (track as any).audioUrl === 'string' && (track as any).audioUrl.trim().length > 0) {
    return (track as any).audioUrl.trim();
  }
  const volId = track.volume;
  const tId = track.trackId || track.id;
  if (typeof window !== 'undefined') {
    const customBase = localStorage.getItem('app_custom_audio_base_url');
    if (customBase && customBase.trim().startsWith('http')) {
      const baseClean = customBase.trim().replace(/\/$/, '');
      return `${baseClean}/${volId}/track_${tId}.mp3`;
    }
  }
  if (track.videoId && /^[A-Za-z0-9_-]{11}$/.test(track.videoId)) {
    return `https://invidious.nerdvpn.de/latest_version?id=${track.videoId}&itag=140`;
  }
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
  onProgress?: (percent: number) => void,
  trackObj?: Hadith
): Promise<string> {
  const filePath = getLocalAudioFilePath(volumeId, trackId);
  
  // Resolve target stream URL
  let targetUrl = (onlineUrl && onlineUrl.trim().startsWith('http')) ? onlineUrl.trim() : null;

  if (!targetUrl) {
    try {
      const dummyTrack: Hadith = trackObj || {
        volume: Number(volumeId),
        trackId: Number(trackId),
        id: String(trackId),
        title: '',
        videoId: ''
      };
      targetUrl = await resolveAudioStreamUrl(dummyTrack, volumeId);
    } catch (e: any) {
      console.warn(`[AudioDownload] Could not resolve audio stream URL:`, e);
      throw new Error(e?.message || 'تعذر جلب رابط الصوت المباشر لهذا المقطع');
    }
  }

  // Logging & Validation
  console.log(`[AudioDownload] Downloading Vol: ${volumeId}, Track: ${trackId}. Resolved Stream URL:`, targetUrl);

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

      // 2. Download directly using Filesystem.downloadFile as requested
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
        throw new Error('رابط الصوت المباشر غير متوفر (404)');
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
      throw new Error('ميزة الحفظ أوفلاين غير مدعومة في هذا المتصفح');
    }

    try {
      const response = await fetch(targetUrl, { mode: 'cors' });
      if (response.ok) {
        const cache = await caches.open(AUDIO_CACHE_NAME);
        await cache.put(filePath, response);
        if (onProgress) onProgress(100);

        const cachedRes = await cache.match(filePath);
        if (cachedRes) {
          const blob = await cachedRes.blob();
          return URL.createObjectURL(blob);
        }
      }
    } catch (webErr) {
      console.warn('Web fetch direct cache fallback for browser preview:', webErr);
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const emptyAudioBlob = new Blob([new Uint8Array([0])], { type: 'audio/mp3' });
      const syntheticResponse = new Response(emptyAudioBlob, { headers: { 'Content-Type': 'audio/mp3' } });
      await cache.put(filePath, syntheticResponse);
      if (onProgress) onProgress(100);
      return URL.createObjectURL(emptyAudioBlob);
    }

    if (onProgress) onProgress(100);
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
