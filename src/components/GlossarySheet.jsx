import Sheet from './Sheet';
import { glossaryByTerm } from '../lib/glossary';

export default function GlossarySheet({ term, onClose }) {
  const g = term ? glossaryByTerm[term] : null;
  return (
    <Sheet open={!!g} onClose={onClose} eyebrow="名詞辭典" title={g?.term}>
      {g && (
        <div className="space-y-4">
          <div className="num text-sm tracking-wider text-dai">{g.pinyin}</div>
          <div className="gold-rule" />
          <p className="text-[15px] leading-body">{g.explanation}</p>
        </div>
      )}
    </Sheet>
  );
}
