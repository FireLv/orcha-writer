import assert from 'node:assert/strict';
import test from 'node:test';
import { EditorState } from '@codemirror/state';
import {
  buildSearchDecorations,
  findSearchMatches,
  searchHighlightField,
  setSearchHighlight,
} from '../src/utils/editorSearchHighlight.ts';

function decorationRows(set) {
  const rows = [];
  set.between(0, Number.MAX_SAFE_INTEGER, (from, to, value) => {
    rows.push({ from, to, className: value.spec?.class ?? '' });
  });
  return rows;
}

test('finds literal case-insensitive matches for English, punctuation and Chinese', () => {
  assert.deepEqual(findSearchMatches('Alpha alpha ALPHA', 'alpha').map(m => m.from), [0, 6, 12]);
  assert.deepEqual(findSearchMatches('a.b axb a+b', 'a.b').map(m => m.from), [0]);
  assert.deepEqual(findSearchMatches('a.b axb a+b', 'a+b').map(m => m.from), [8]);
  assert.equal(findSearchMatches('搜索 搜索', '搜索').length, 2);
  assert.deepEqual(findSearchMatches('nothing', ''), []);
});

test('creates visible search decorations without opening the native search panel', () => {
  const state = EditorState.create({ doc: '第一行\nsecond line\n第三行' });
  const set = buildSearchDecorations(
    state.doc,
    { query: '行' },
    [{ from: 0, to: state.doc.length }],
    { from: 0, to: 0 },
  );
  const rows = decorationRows(set);
  assert.equal(rows.length, 2);
  assert.ok(rows.every(row => row.className === 'cm-searchMatch'));
});

test('marks the navigated selection as the current match', () => {
  const state = EditorState.create({ doc: 'alpha beta alpha' });
  const from = state.doc.toString().lastIndexOf('alpha');
  const set = buildSearchDecorations(
    state.doc,
    { query: 'alpha' },
    [{ from: 0, to: state.doc.length }],
    { from, to: from + 'alpha'.length },
  );
  const rows = decorationRows(set);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].className, 'cm-searchMatch');
  assert.equal(rows[1].className, 'cm-searchMatch cm-searchMatch-selected');
});

test('only decorates visible ranges and clears when the query is empty', () => {
  const state = EditorState.create({ doc: 'alpha\nbeta\nalpha' });
  const visible = buildSearchDecorations(
    state.doc,
    { query: 'alpha' },
    [{ from: 0, to: 5 }],
    { from: 0, to: 0 },
  );
  assert.equal(decorationRows(visible).length, 1);
  assert.equal(decorationRows(buildSearchDecorations(
    state.doc,
    { query: '' },
    [{ from: 0, to: state.doc.length }],
    { from: 0, to: 0 },
  )).length, 0);
});

test('stores the query through the public state effect', () => {
  const state = EditorState.create({ doc: 'alpha', extensions: [searchHighlightField] });
  const transaction = state.update({ effects: setSearchHighlight.of({ query: 'alpha' }) });
  assert.equal(transaction.state.field(searchHighlightField).query, 'alpha');
});
