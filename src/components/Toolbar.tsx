import type { Tool } from '../types';

const COLORS = ['#e0332f', '#1f6fe5', '#1f9e4c', '#f2a90c', '#8b2fd1', '#111111'];

interface ToolbarProps {
  activeTool: Tool;
  onToolChange: (tool: Tool) => void;
  color: string;
  onColorChange: (color: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  hasSelection: boolean;
  onDeleteSelected: () => void;
  onClearAll: () => void;
  onExport: () => void;
  onNewImage: () => void;
  quotaWarning: boolean;
}

export function Toolbar({
  activeTool,
  onToolChange,
  color,
  onColorChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  hasSelection,
  onDeleteSelected,
  onClearAll,
  onExport,
  onNewImage,
  quotaWarning,
}: ToolbarProps) {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <button
          type="button"
          className={`btn${activeTool === 'select' ? ' active' : ''}`}
          onClick={() => onToolChange('select')}
          title="Select / move / delete"
        >
          Select
        </button>
        <button
          type="button"
          className={`btn${activeTool === 'circle' ? ' active' : ''}`}
          onClick={() => onToolChange('circle')}
          title="Circle a note"
        >
          ◯ Circle
        </button>
        <button
          type="button"
          className={`btn${activeTool === 'label' ? ' active' : ''}`}
          onClick={() => onToolChange('label')}
          title="Label a note (letter + sharp/flat)"
        >
          A♯ Label
        </button>
      </div>

      <div className="toolbar-group">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            className={`color-swatch${color === c ? ' active' : ''}`}
            style={{ backgroundColor: c }}
            onClick={() => onColorChange(c)}
            aria-label={`Color ${c}`}
          />
        ))}
        <input
          type="color"
          className="color-custom"
          value={color}
          onChange={(e) => onColorChange(e.target.value)}
          aria-label="Custom color"
        />
      </div>

      <div className="toolbar-group">
        <button type="button" className="btn" onClick={onUndo} disabled={!canUndo}>
          Undo
        </button>
        <button type="button" className="btn" onClick={onRedo} disabled={!canRedo}>
          Redo
        </button>
        <button
          type="button"
          className="btn"
          onClick={onDeleteSelected}
          disabled={!hasSelection}
        >
          Delete
        </button>
        <button type="button" className="btn" onClick={onClearAll}>
          Clear All
        </button>
      </div>

      <div className="toolbar-group">
        <button type="button" className="btn" onClick={onNewImage}>
          New Image
        </button>
        <button type="button" className="btn btn-primary" onClick={onExport}>
          Save PNG
        </button>
      </div>

      {quotaWarning && (
        <div className="toolbar-warning">
          Autosave disabled — image too large for browser storage. Remember to Save PNG.
        </div>
      )}
    </div>
  );
}
