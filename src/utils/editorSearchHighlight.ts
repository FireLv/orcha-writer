import { RangeSetBuilder, StateEffect, StateField, type Text } from '@codemirror/state';
import { Decoration, EditorView, ViewPlugin, type DecorationSet, type ViewUpdate } from '@codemirror/view';

export interface SearchHighlightSpec {
  query: string;
}

export const setSearchHighlight = StateEffect.define<SearchHighlightSpec>();

export const searchHighlightField = StateField.define<SearchHighlightSpec>({
  create: () => ({ query: '' }),
  update(value, transaction) {
    let next = value;
    for (const effect of transaction.effects) {
      if (effect.is(setSearchHighlight)) next = effect.value;
    }
    return next;
  },
});

const SEARCH_SPECIAL_CHARACTERS = new Set(['.', '*', '+', '?', '^', '$', '{', '}', '(', ')', '|', '[', ']', '\\']);

export function escapeSearchRegExp(value: string): string {
  return Array.from(value)
    .map(character => (SEARCH_SPECIAL_CHARACTERS.has(character) ? '\\' + character : character))
    .join('');
}

export interface SearchTextMatch {
  from: number;
  to: number;
}

/** Find literal, case-insensitive matches in a plain text string. */
export function findSearchMatches(text: string, query: string): SearchTextMatch[] {
  if (!query) return [];
  const regex = new RegExp(escapeSearchRegExp(query), 'gi');
  const matches: SearchTextMatch[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match[0].length === 0) {
      regex.lastIndex += 1;
      continue;
    }
    matches.push({ from: match.index, to: match.index + match[0].length });
  }
  return matches;
}

const matchDecoration = Decoration.mark({ class: 'cm-searchMatch' });
const selectedDecoration = Decoration.mark({ class: 'cm-searchMatch cm-searchMatch-selected' });

/**
 * Build visible search decorations without relying on CodeMirror's native search panel.
 * Only visible line ranges are scanned so long documents stay responsive.
 */
export function buildSearchDecorations(
  doc: Text,
  spec: SearchHighlightSpec,
  visibleRanges: readonly { from: number; to: number }[],
  selection: { from: number; to: number },
): DecorationSet {
  if (!spec.query) return Decoration.none;

  const collected: SearchTextMatch[] = [];
  const seen = new Set<string>();
  for (const range of visibleRanges) {
    const start = doc.lineAt(Math.max(0, Math.min(range.from, doc.length))).from;
    const end = doc.lineAt(Math.max(0, Math.min(range.to, doc.length))).to;
    for (const match of findSearchMatches(doc.sliceString(start, end), spec.query)) {
      const from = start + match.from;
      const to = start + match.to;
      const key = from + ':' + to;
      if (seen.has(key)) continue;
      seen.add(key);
      collected.push({ from, to });
    }
  }

  collected.sort((left, right) => left.from - right.from || left.to - right.to);
  const builder = new RangeSetBuilder<Decoration>();
  const hasSelection = selection.from !== selection.to;
  for (const match of collected) {
    const isSelected = hasSelection && selection.from === match.from && selection.to === match.to;
    builder.add(match.from, match.to, isSelected ? selectedDecoration : matchDecoration);
  }
  return builder.finish();
}

class SearchHighlightViewPlugin {
  decorations: DecorationSet;

  constructor(view: EditorView) {
    this.decorations = buildSearchDecorations(
      view.state.doc,
      view.state.field(searchHighlightField),
      view.visibleRanges,
      view.state.selection.main,
    );
  }

  update(update: ViewUpdate) {
    const specChanged = update.transactions.some(transaction =>
      transaction.effects.some(effect => effect.is(setSearchHighlight)),
    );
    if (update.docChanged || update.selectionSet || update.viewportChanged || specChanged) {
      this.decorations = buildSearchDecorations(
        update.state.doc,
        update.state.field(searchHighlightField),
        update.view.visibleRanges,
        update.state.selection.main,
      );
    }
  }
}

export const searchHighlightExtension = [
  searchHighlightField,
  ViewPlugin.fromClass(SearchHighlightViewPlugin, {
    decorations: plugin => plugin.decorations,
  }),
];
