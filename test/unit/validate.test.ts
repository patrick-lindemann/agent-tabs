import { describe, expect, it } from 'vitest';
import { isWebviewMessage } from '../../src/validate';

describe('webview message validation', () => {
  it('accepts every valid webview message type', () => {
    const valid = [
      { type: 'ready' },
      { type: 'input', id: 'tab', data: 'ls' },
      { type: 'resize', id: 'tab', cols: 80, rows: 24 },
      { type: 'newTab' },
      { type: 'newTabWithProfile' },
      { type: 'newTabWithCommand' },
      { type: 'closeTab', id: 'tab' },
      { type: 'switchTab', id: 'tab' },
      { type: 'moveTab', id: 'tab', index: 0 },
      { type: 'moveTab', id: 'tab', index: 0, pane: 'pane' },
      { type: 'splitTab', id: 'tab', pane: 'pane', side: 'right' },
      { type: 'focusPane', pane: 'pane' },
      { type: 'resizeSplit', split: 'split', sizes: [1, 0.5] },
      { type: 'newTab', pane: 'pane' },
      { type: 'newTabWithProfile', pane: 'pane' },
      { type: 'openFile', id: 'tab', path: 'a.ts', line: 3, column: 2 },
      { type: 'openLink', url: 'https://example.com/a?b=1' },
      { type: 'copy', text: 'selected text' },
      { type: 'paste', id: 'tab' },
      { type: 'focus', focused: true }
    ];
    expect(valid.every(isWebviewMessage)).toBe(true);
  });

  it('validates message shapes and bounds', () => {
    expect(isWebviewMessage({ type: 'resize', id: 'tab', cols: 80, rows: 24 })).toBe(true);
    expect(isWebviewMessage({ type: 'resize', id: '', cols: 80, rows: 24 })).toBe(false);
    expect(isWebviewMessage({ type: 'newTab', extra: true })).toBe(false);
    expect(isWebviewMessage({ type: 'renameTab', id: 'tab', name: 'Build log' })).toBe(true);
    expect(isWebviewMessage({ type: 'renameTab', id: '', name: 'Build log' })).toBe(false);
    expect(isWebviewMessage({ type: 'renameTab', id: 'tab', name: 5 })).toBe(false);
    expect(isWebviewMessage({ type: 'splitTab', id: 'tab', pane: 'pane', side: 'after' })).toBe(
      false
    );
    expect(isWebviewMessage({ type: 'resizeSplit', split: 'split', sizes: [1, 0] })).toBe(false);
    expect(isWebviewMessage({ type: 'resizeSplit', split: 'split', sizes: [Number.NaN] })).toBe(
      false
    );
    expect(isWebviewMessage({ type: 'resizeSplit', sizes: [1, 1] })).toBe(false);
    expect(isWebviewMessage({ type: 'newTab', pane: '' })).toBe(false);
    for (const index of [-1, 1.5, '2', undefined]) {
      expect(isWebviewMessage({ type: 'moveTab', id: 'tab', index }), String(index)).toBe(false);
    }
    expect(isWebviewMessage({ type: 'openFile', id: 'tab', path: 'a.ts', line: 3 })).toBe(true);
    expect(isWebviewMessage({ type: 'openLink', url: 'http://localhost:3000' })).toBe(true);
    for (const url of ['file:///etc/passwd', 'javascript:alert(1)', 'vscode://x', 42]) {
      expect(isWebviewMessage({ type: 'openLink', url }), String(url)).toBe(false);
    }
    expect(isWebviewMessage({ type: 'copy', text: 42 })).toBe(false);
    expect(isWebviewMessage({ type: 'paste', id: '' })).toBe(false);
    expect(isWebviewMessage({ type: 'copy', text: 'x'.repeat(1_000_001) })).toBe(false);
  });
});
