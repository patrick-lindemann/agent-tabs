import { describe, expect, it, vi } from 'vitest';
import { dispatchMessage, type MessageHandlerContext } from '../../src/webview/messages';

function mockContext() {
  return { handleCopy: vi.fn(), handlePaste: vi.fn() } as unknown as MessageHandlerContext & {
    handleCopy: ReturnType<typeof vi.fn>;
    handlePaste: ReturnType<typeof vi.fn>;
  };
}

describe('clipboard messages', () => {
  it('sends copied text to the clipboard handler', () => {
    const ctx = mockContext();
    dispatchMessage({ type: 'copy', text: 'selected' }, ctx);
    expect(ctx.handleCopy).toHaveBeenCalledWith('selected');
  });

  it('asks for the clipboard for the tab that pastes', () => {
    const ctx = mockContext();
    dispatchMessage({ type: 'paste', id: 'tab' }, ctx);
    expect(ctx.handlePaste).toHaveBeenCalledWith('tab');
  });

  it('drops malformed clipboard messages', () => {
    const ctx = mockContext();
    dispatchMessage({ type: 'copy' }, ctx);
    dispatchMessage({ type: 'paste' }, ctx);
    expect(ctx.handleCopy).not.toHaveBeenCalled();
    expect(ctx.handlePaste).not.toHaveBeenCalled();
  });
});
