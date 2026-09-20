import React, { useEffect, useRef, useState } from 'react';

interface Props {
  autoPlayOnLoad?: boolean;
  videoId: string;
  initialTime?: number;
  onReady?: (player: any) => void;
  onStateChange?: (state: number) => void;
  onEnd?: () => void;
}

export const YouTubePlayer: React.FC<Props> = ({ videoId, initialTime = 0, autoPlayOnLoad, onReady, onStateChange, onEnd }) => {
  const onReadyRef = useRef(onReady);
  const onStateChangeRef = useRef(onStateChange);
  const onEndRef = useRef(onEnd);
  const initialTimeRef = useRef(initialTime);
  
  useEffect(() => {
    initialTimeRef.current = initialTime;
  }, [initialTime]);
  
  useEffect(() => {
    onReadyRef.current = onReady;
    onStateChangeRef.current = onStateChange;
    onEndRef.current = onEnd;
  }, [onReady, onStateChange, onEnd]);
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if ((window as any).YT && (window as any).YT.Player) {
      initPlayer();
    } else {
      if (!(window as any).YT_API_INJECTED) {
        (window as any).YT_API_INJECTED = true;
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        if (firstScriptTag && firstScriptTag.parentNode) {
          firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        } else {
          document.head.appendChild(tag);
        }
      }

      const checkYT = setInterval(() => {
        if ((window as any).YT && (window as any).YT.Player) {
          clearInterval(checkYT);
          initPlayer();
        }
      }, 100);

      return () => {
        clearInterval(checkYT);
        if (playerRef.current) {
          playerRef.current.destroy();
          playerRef.current = null;
        }
      };
    }

    return () => {
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, []);

  const initPlayer = () => {
    if (!containerRef.current) return;
    try {
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        playerRef.current.destroy();
      }
    } catch (e) {}
    
    try {
      const startTime = Math.floor(initialTimeRef.current || 0);
      playerRef.current = new (window as any).YT.Player(containerRef.current, {
        videoId: videoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          start: startTime,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          playsinline: 1,
          iv_load_policy: 3
        },
        events: {
          onReady: (event: any) => {
            try {
              if (startTime > 0) {
                event.target.seekTo(startTime, true);
              }
              if (event.target && typeof event.target.setPlaybackQuality === 'function') {
                event.target.setPlaybackQuality('small');
              }
            } catch (e) {}
            if (onReadyRef.current) onReadyRef.current(event.target);
          },
          onStateChange: (event: any) => {
            try {
              if (event.target && typeof event.target.setPlaybackQuality === 'function') {
                event.target.setPlaybackQuality('small');
              }
            } catch (e) {}
            if (onStateChangeRef.current) onStateChangeRef.current(event.data);
            if (event.data === 0 && onEndRef.current) {
              onEndRef.current();
            }
          },
          onError: (event: any) => {
            console.warn('YouTube Player Event Error:', event.data);
          }
        }
      });
    } catch (e) {
      console.warn('Error initializing YT Player:', e);
    }
  };

  // Handle videoId change
  useEffect(() => {
    if (playerRef.current && videoId) {
      const startTime = Math.floor(initialTime || 0);
      try {
        if (autoPlayOnLoad && typeof playerRef.current.loadVideoById === 'function') {
          playerRef.current.loadVideoById({
            videoId: videoId,
            startSeconds: startTime,
            suggestedQuality: 'tiny'
          });
        } else if (typeof playerRef.current.cueVideoById === 'function') {
          playerRef.current.cueVideoById({
            videoId: videoId,
            startSeconds: startTime,
            suggestedQuality: 'tiny'
          });
        }
        if (typeof playerRef.current.setPlaybackQuality === 'function') {
          playerRef.current.setPlaybackQuality('small');
        }
      } catch (e) {
        try {
          if (typeof playerRef.current.cueVideoById === 'function') {
            playerRef.current.cueVideoById(videoId, startTime, 'tiny');
          }
        } catch (err) {}
      }
    }
    
    return () => {
      if (playerRef.current) {
        try {
          if (typeof playerRef.current.stopVideo === 'function') {
            playerRef.current.stopVideo();
          }
        } catch (e) {}
      }
    };
  }, [videoId, autoPlayOnLoad]);

  return (
    <div id="yt-persistent-wrapper">
      <div ref={containerRef}></div>
    </div>
  );
};
