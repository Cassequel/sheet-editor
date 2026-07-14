import { useLayoutEffect, useRef, useState } from 'react';
import type { Accidental, NoteLetter } from '../types';

const LETTERS: NoteLetter[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const ACCIDENTALS: { value: Accidental; label: string }[] = [
  { value: 'sharp', label: '♯' },
  { value: 'flat', label: '♭' },
  { value: 'natural', label: '♮' },
  { value: 'none', label: '—' },
];

interface NotePickerProps {
  clientX: number;
  clientY: number;
  onCommit: (letter: NoteLetter, accidental: Accidental) => void;
  onCancel: () => void;
}

export function NotePicker({ clientX, clientY, onCommit, onCancel }: NotePickerProps) {
  const [accidental, setAccidental] = useState<Accidental>('none');
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<{ left: number; top: number }>({
    left: clientX,
    top: clientY,
  });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const margin = 8;
    let left = clientX - rect.width / 2;
    let top = clientY + 16;
    left = Math.min(Math.max(margin, left), window.innerWidth - rect.width - margin);
    if (top + rect.height + margin > window.innerHeight) {
      top = clientY - rect.height - 16;
    }
    top = Math.min(Math.max(margin, top), window.innerHeight - rect.height - margin);
    setStyle({ left, top });
  }, [clientX, clientY]);

  return (
    <>
      <div className="note-picker-backdrop" onClick={onCancel} />
      <div
        ref={ref}
        className="note-picker"
        style={{ left: style.left, top: style.top }}
      >
        <div className="note-picker-row">
          {ACCIDENTALS.map((a) => (
            <button
              key={a.value}
              type="button"
              className={`btn note-picker-accidental${accidental === a.value ? ' active' : ''}`}
              onClick={() => setAccidental(a.value)}
            >
              {a.label}
            </button>
          ))}
        </div>
        <div className="note-picker-row">
          {LETTERS.map((letter) => (
            <button
              key={letter}
              type="button"
              className="btn note-picker-letter"
              onClick={() => onCommit(letter, accidental)}
            >
              {letter}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
