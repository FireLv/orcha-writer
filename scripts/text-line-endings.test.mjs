import assert from 'node:assert/strict';
import test from 'node:test';
import { EditorState } from '@codemirror/state';
import { documentTextChanged, documentTextsEqual, normalizeLineEndings } from '../src/utils/textLineEndings.ts';

test('normalizes CRLF and lone CR to LF', () => {
  assert.equal(normalizeLineEndings('a\r\nb\rc\nd'), 'a\nb\nc\nd');
});

test('treats newline representation changes as the same document text', () => {
  assert.equal(documentTextsEqual('第一行\r\n第二行\r\n', '第一行\n第二行\n'), true);
  assert.equal(documentTextsEqual('a\rb', 'a\nb'), true);
  assert.equal(documentTextsEqual('a\r\nb', 'a\nb\n'), false);
  assert.equal(documentTextChanged('a\r\nb', 'a\nb'), false);
  assert.equal(documentTextChanged('a\r\nb', 'a\nbc'), true);
});

test('reproduces the CRLF initialization mismatch and resolves it through logical comparison', () => {
  const fileContent = '# 标题\r\n\r\n正文\r\n';
  const state = EditorState.create({ doc: fileContent });
  const editorContent = state.doc.toString();
  assert.notEqual(editorContent, fileContent);
  assert.equal(documentTextsEqual(editorContent, fileContent), true);
  assert.equal(documentTextChanged(editorContent, fileContent), false);
});
