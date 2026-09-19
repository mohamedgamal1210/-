const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const badStateBlock = `  const onPlayerStateChange = (state: number) => {
    setIsPlaying(state === 1); // 1 is PLAYING
    if (state === 1) {
      const getDuration = async () => {
        try {
          const dur = await event.target.getDuration();
          setDuration(dur || 0);
        } catch (e) {}
      }
      getDuration();
    }
  };`;
const goodStateBlock = `  const onPlayerStateChange = (state: number) => {
    setIsPlaying(state === 1); // 1 is PLAYING
    if (state === 1 && player) {
      const getDuration = async () => {
        try {
          const dur = await player.getDuration();
          setDuration(dur || 0);
        } catch (e) {}
      }
      getDuration();
    }
  };`;
code = code.replace(badStateBlock, goodStateBlock);

const badEndBlock = `  const onPlayerEnd = () => {
    if (repeatMode === 'infinite') {
      event.target.seekTo(0);
      event.target.playVideo();
    } else {
      const maxPlays = parseInt(repeatMode, 10);
      if (maxPlays > 0 && playCount < maxPlays - 1) {
        setPlayCount(c => c + 1);
        event.target.seekTo(0);
        event.target.playVideo();
      } else {
        setPlayCount(0);
        
        if (autoplayNext && currentHadith) {
          const idx = volumeHadiths.findIndex(h => h.id === currentHadith.id);
          if (idx !== -1 && idx < volumeHadiths.length - 1) {
            setCurrentHadith(volumeHadiths[idx + 1]);
          }
        }
      }
    }
  };`;
const goodEndBlock = `  const onPlayerEnd = () => {
    if (!player) return;
    if (repeatMode === 'infinite') {
      player.seekTo(0);
      player.playVideo();
    } else {
      const maxPlays = parseInt(repeatMode, 10);
      if (maxPlays > 0 && playCount < maxPlays - 1) {
        setPlayCount(c => c + 1);
        player.seekTo(0);
        player.playVideo();
      } else {
        setPlayCount(0);
        
        if (autoplayNext && currentHadith) {
          const idx = volumeHadiths.findIndex(h => h.id === currentHadith.id);
          if (idx !== -1 && idx < volumeHadiths.length - 1) {
            setCurrentHadith(volumeHadiths[idx + 1]);
          }
        }
      }
    }
  };`;
code = code.replace(badEndBlock, goodEndBlock);
fs.writeFileSync('src/App.tsx', code);
