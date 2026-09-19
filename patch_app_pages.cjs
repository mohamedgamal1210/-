const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Add the dynamicVolumePages state near the top of App component
const stateTarget = "const [searchQuery, setSearchQuery] = useState('');";
const stateReplacement = `const [searchQuery, setSearchQuery] = useState('');
  const [dynamicVolumePages, setDynamicVolumePages] = useState<Record<number, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('dynamic_volume_pages') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const handler = (e: any) => {
      setDynamicVolumePages(prev => ({ ...prev, [e.detail.volumeId]: e.detail.numPages }));
    };
    window.addEventListener('volumePagesUpdated', handler);
    return () => window.removeEventListener('volumePagesUpdated', handler);
  }, []);`;

content = content.replace(stateTarget, stateReplacement);

// Replace VOLUME_TOTAL_PAGES usage
content = content.replace(/VOLUME_TOTAL_PAGES\[id\] \|\| 0/g, '(dynamicVolumePages[id] || VOLUME_TOTAL_PAGES[id] || 0)');
content = content.replace(/VOLUME_TOTAL_PAGES\[vol\.id\] \|\| \d+/g, '(dynamicVolumePages[vol.id] || VOLUME_TOTAL_PAGES[vol.id] || 100)');
content = content.replace(/VOLUME_TOTAL_PAGES\[volId\]/g, '(dynamicVolumePages[volId] || VOLUME_TOTAL_PAGES[volId] || 100)');

fs.writeFileSync('src/App.tsx', content);
