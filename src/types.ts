export type NoteLetter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export type Accidental = 'sharp' | 'flat' | 'natural' | 'none';

export interface CircleAnnotation {
  id: string;
  type: 'circle';
  color: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface LabelAnnotation {
  id: string;
  type: 'label';
  color: string;
  x: number;
  y: number;
  letter: NoteLetter;
  accidental: Accidental;
}

export type Annotation = CircleAnnotation | LabelAnnotation;

export type Tool = 'select' | 'circle' | 'label';

export interface CanonicalImage {
  dataUrl: string;
  width: number;
  height: number;
}

export function accidentalSymbol(accidental: Accidental): string {
  switch (accidental) {
    case 'sharp':
      return '♯';
    case 'flat':
      return '♭';
    case 'natural':
      return '♮';
    case 'none':
      return '';
  }
}

export function labelText(ann: LabelAnnotation): string {
  return `${ann.letter}${accidentalSymbol(ann.accidental)}`;
}
