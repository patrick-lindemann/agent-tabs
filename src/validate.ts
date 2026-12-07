import type { WebviewMessage } from './types';

const MAX_TEXT = 1_000_000;
const MAX_ID = 256;
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const isString = (value: unknown, max = MAX_TEXT): value is string =>
  typeof value === 'string' && value.length <= max;
const isId = (value: unknown): value is string => isString(value, MAX_ID) && value.length > 0;
const isDimension = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 1000;
const isLineNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 1_000_000;

export function isWebviewMessage(value: unknown): value is WebviewMessage {
  if (!isRecord(value) || typeof value.type !== 'string') return false;
  switch (value.type) {
    case 'ready':
      return (
        (value.cols === undefined || isDimension(value.cols)) &&
        (value.rows === undefined || isDimension(value.rows))
      );
    case 'input':
      return isId(value.id) && isString(value.data);
    case 'resize':
      return isId(value.id) && isDimension(value.cols) && isDimension(value.rows);
    case 'closeTab':
    case 'switchTab':
    case 'paste':
      return isId(value.id);
    case 'renameTab':
      return isId(value.id) && isString(value.name);
    case 'moveTab':
      return (
        isId(value.id) &&
        typeof value.index === 'number' &&
        Number.isInteger(value.index) &&
        value.index >= 0 &&
        value.index <= 10_000 &&
        (value.pane === undefined || isId(value.pane))
      );
    case 'splitTab':
      return (
        isId(value.id) &&
        isId(value.pane) &&
        typeof value.side === 'string' &&
        ['top', 'bottom', 'left', 'right'].includes(value.side)
      );
    case 'focusPane':
      return isId(value.pane);
    case 'resizeSplit':
      return (
        isId(value.split) &&
        Array.isArray(value.sizes) &&
        value.sizes.length <= 100 &&
        value.sizes.every(
          (size) => typeof size === 'number' && Number.isFinite(size) && size > 0 && size <= 1000
        )
      );
    case 'openFile':
      return (
        isId(value.id) &&
        isString(value.path, 32_000) &&
        (value.line === undefined || isLineNumber(value.line)) &&
        (value.column === undefined || isLineNumber(value.column))
      );
    case 'openLink':
      return isString(value.url, 32_000) && /^https?:\/\//i.test(value.url);
    case 'copy':
      return isString(value.text);
    case 'focus':
      return typeof value.focused === 'boolean';
    case 'newTab':
    case 'newTabWithProfile':
      return (
        Object.keys(value).every((key) => key === 'type' || key === 'pane') &&
        (value.pane === undefined || isId(value.pane))
      );
    case 'newTabWithCommand':
      return Object.keys(value).length === 1;
    default:
      return false;
  }
}
