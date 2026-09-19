const fs = require('fs');
let app = fs.readFileSync('src/App.tsx', 'utf8');

// Update activeView state
app = app.replace(
  "const [activeView, setActiveView] = useState<'dashboard' | 'viewer'>('dashboard');",
  "const [activeView, setActiveView] = useState<'dashboard' | 'volume_hub' | 'viewer'>('dashboard');\n  const [viewerMode, setViewerMode] = useState<'main' | 'gareeb'>('main');"
);

// Update openVolume
const oldOpenVolume = `  const openVolume = (volId: number) => {
    setActiveVolume(volId);
    setActiveView('viewer');
    setIsSidebarOpen(false);
  };`;

const newOpenVolume = `  const openVolume = (volId: number) => {
    setActiveVolume(volId);
    setActiveView('volume_hub');
    setIsSidebarOpen(false);
  };
  
  const openMainPdf = () => {
    setViewerMode('main');
    setActiveView('viewer');
  };
  
  const openGareebPdf = () => {
    setViewerMode('gareeb');
    setActiveView('viewer');
  };`;

app = app.replace(oldOpenVolume, newOpenVolume);

// Pass the adjusted volumeId to PdfViewer
// Wait, PdfViewer expects volumeId.
// For 'main', we pass activeVolume.
// For 'gareeb', we pass activeVolume + 4.
app = app.replace(
  'volumeId={activeVolume}',
  'volumeId={viewerMode === \'main\' ? activeVolume : activeVolume + 4}'
);

fs.writeFileSync('src/App.tsx', app);
