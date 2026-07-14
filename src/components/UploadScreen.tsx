import { useCallback, useRef, useState } from 'react';

interface UploadScreenProps {
  onFileSelected: (file: File) => void;
  error?: string | null;
}

export function UploadScreen({ onFileSelected, error }: UploadScreenProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (file) onFileSelected(file);
    },
    [onFileSelected],
  );

  return (
    <div className="upload-screen">
      <div
        className={`upload-dropzone${dragOver ? ' drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
      >
        <h1>Sheet Music Annotator</h1>
        <p>Upload a photo or scan of sheet music (PNG or JPEG)</p>
        <button type="button" className="btn btn-primary">
          Choose Image
        </button>
        <p className="upload-hint">or drag and drop it here</p>
        {error && <p className="upload-error">{error}</p>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        style={{ display: 'none' }}
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
