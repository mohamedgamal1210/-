cat << 'INNER_EOF' > temp_replace.ts
  const openVolume = async (volId: number) => {
    setActiveVolume(volId);
    
    setLoopA(null);
    setLoopB(null);
    setIsLoopingAB(false);
    setCurrentTime(0);
    setIsPlaying(false);
    if (player) {
      player.stopVideo();
    }
    
    setIsSidebarOpen(false);

    // 1. إعادة ضبط الصوتيات والنص فوراً لمنع تداخل المجلد الرابع
    setCurrentHadith(null);

    // 2. Load explicitly
    const { loadBookContentAndAudio } = await import('./DynamicFetcher');
    const tracks = await loadBookContentAndAudio(volId);
    
    if (tracks.length > 0) {
      setHadithData(prev => {
        // filter out the current volume tracks to avoid duplicates, then append the newly fetched ones
        return [...prev.filter(h => h.volume !== volId), ...tracks];
      });
      setCurrentHadith(tracks[0]);
    } else {
      setCurrentHadith(null);
    }

    if (volId >= 1 && volId <= 6) {
      setActiveView('volume_hub');
    } else {
      setViewerMode('main');
      setActiveView('viewer');
    }
  };
INNER_EOF
awk '
  /const openVolume = / {
    in_block = 1
    system("cat temp_replace.ts")
    next
  }
  in_block {
    if (/const openMainPdf = \(\) => {/) {
      in_block = 0
      print $0
    }
    next
  }
  { print $0 }
' src/App.tsx > src/App.tsx.new
mv src/App.tsx.new src/App.tsx
