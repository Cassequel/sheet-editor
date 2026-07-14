import { useCallback, useEffect, useState } from 'react';
import type { CanonicalImage, NoteLetter, Accidental, Tool } from './types';
import { UploadScreen } from './components/UploadScreen';
import { Toolbar } from './components/Toolbar';
import { CanvasStage } from './components/CanvasStage';
import { NotePicker } from './components/NotePicker';
import { useAnnotations } from './hooks/useAnnotations';
import { useAutosave } from './hooks/useAutosave';
import { loadCanonicalImage, loadImage } from './lib/imageUtils';
import { exportAnnotatedPng } from './lib/exportPng';
import { loadSession, clearSession } from './lib/storage';

const DEFAULT_COLOR = '#e0332f';

interface PendingLabel {
  imagePoint: { x: number; y: number };
  clientX: number;
  clientY: number;
}

function App() {
  const [canonicalImage, setCanonicalImage] = useState<CanonicalImage | null>(null);
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [tool, setTool] = useState<Tool>('circle');
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingLabel, setPendingLabel] = useState<PendingLabel | null>(null);
  const [restoredOnce, setRestoredOnce] = useState(false);

  const { annotations, add, update, remove, clear, restore, undo, redo, canUndo, canRedo } =
    useAnnotations();

  const { quotaWarning } = useAutosave(canonicalImage, annotations);

  // Restore a previous session from localStorage on first mount.
  useEffect(() => {
    if (restoredOnce) return;
    setRestoredOnce(true);
    const session = loadSession();
    if (!session) return;
    loadImage(session.image.dataUrl)
      .then((img) => {
        setCanonicalImage(session.image);
        setImageElement(img);
        restore(session.annotations);
      })
      .catch(() => clearSession());
  }, [restoredOnce, restore]);

  const handleFileSelected = useCallback((file: File) => {
    if (!/^image\/(png|jpeg)$/.test(file.type)) {
      setUploadError('Please choose a PNG or JPEG image.');
      return;
    }
    setUploadError(null);
    loadCanonicalImage(file)
      .then(async (canonical) => {
        const img = await loadImage(canonical.dataUrl);
        setCanonicalImage(canonical);
        setImageElement(img);
        restore([]);
        setSelectedId(null);
      })
      .catch(() => setUploadError('Could not read that image. Please try another file.'));
  }, [restore]);

  const handleNewImage = useCallback(() => {
    clearSession();
    setCanonicalImage(null);
    setImageElement(null);
    restore([]);
    setSelectedId(null);
    setPendingLabel(null);
  }, [restore]);

  const handleToolChange = useCallback((next: Tool) => {
    setTool(next);
    setSelectedId(null);
    setPendingLabel(null);
  }, []);

  const handleRequestLabel = useCallback(
    (imagePoint: { x: number; y: number }, clientX: number, clientY: number) => {
      setPendingLabel({ imagePoint, clientX, clientY });
    },
    [],
  );

  const handleCommitLabel = useCallback(
    (letter: NoteLetter, accidental: Accidental) => {
      if (!pendingLabel) return;
      add({
        id: crypto.randomUUID(),
        type: 'label',
        color,
        x: pendingLabel.imagePoint.x,
        y: pendingLabel.imagePoint.y,
        letter,
        accidental,
      });
      setPendingLabel(null);
    },
    [pendingLabel, add, color],
  );

  const handleDeleteSelected = useCallback(() => {
    if (!selectedId) return;
    remove(selectedId);
    setSelectedId(null);
  }, [selectedId, remove]);

  const handleClearAll = useCallback(() => {
    clear();
    setSelectedId(null);
  }, [clear]);

  const handleExport = useCallback(() => {
    if (!imageElement || !canonicalImage) return;
    exportAnnotatedPng(imageElement, canonicalImage.width, canonicalImage.height, annotations);
  }, [imageElement, canonicalImage, annotations]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        handleDeleteSelected();
      } else if (e.key === 'Escape') {
        setSelectedId(null);
        setPendingLabel(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, handleDeleteSelected]);

  if (!canonicalImage || !imageElement) {
    return <UploadScreen onFileSelected={handleFileSelected} error={uploadError} />;
  }

  return (
    <div className="app">
      <Toolbar
        activeTool={tool}
        onToolChange={handleToolChange}
        color={color}
        onColorChange={setColor}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        hasSelection={!!selectedId}
        onDeleteSelected={handleDeleteSelected}
        onClearAll={handleClearAll}
        onExport={handleExport}
        onNewImage={handleNewImage}
        quotaWarning={quotaWarning}
      />
      <CanvasStage
        image={imageElement}
        imageWidth={canonicalImage.width}
        imageHeight={canonicalImage.height}
        annotations={annotations}
        tool={tool}
        color={color}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAddAnnotation={add}
        onUpdateAnnotation={update}
        onRequestLabel={handleRequestLabel}
      />
      {pendingLabel && (
        <NotePicker
          clientX={pendingLabel.clientX}
          clientY={pendingLabel.clientY}
          onCommit={handleCommitLabel}
          onCancel={() => setPendingLabel(null)}
        />
      )}
    </div>
  );
}

export default App;
