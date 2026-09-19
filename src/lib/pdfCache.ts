export const CACHE_NAME = 'rawaq-pdf-cache-v1';

export async function isDownloaded(url: string): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(CACHE_NAME);
    const response = await cache.match(url);
    return !!response;
  } catch (error) {
    console.error('Error checking PDF cache:', error);
    return false;
  }
}

export async function downloadPDF(url: string): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(CACHE_NAME);
    const request = new Request(url, { mode: 'cors' });
    await cache.add(request);
  } catch (error) {
    console.error('Error downloading PDF:', error);
    throw error;
  }
}

export async function deletePDF(url: string): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.delete(url);
  } catch (error) {
    console.error('Error deleting PDF:', error);
    throw error;
  }
}

export async function getPDFSource(url: string): Promise<string> {
  if (typeof caches === 'undefined') return url;
  try {
    const cache = await caches.open(CACHE_NAME);
    const response = await cache.match(url);
    if (response) {
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    }
  } catch (error) {
    console.error('Error fetching PDF from cache:', error);
  }
  return url;
}
