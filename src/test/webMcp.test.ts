import { describe, it, expect, vi, afterEach } from 'vitest';
import { registerWebMcpTools, buildWebMcpTools } from '../utils/webMcp';

describe('WebMCP tool registration', () => {
    afterEach(() => {
        delete (navigator as any).modelContext;
        delete (document as any).modelContext;
    });

    it('is a safe no-op when modelContext is unavailable', () => {
        const cleanup = registerWebMcpTools();
        expect(typeof cleanup).toBe('function');
        expect(() => cleanup()).not.toThrow();
    });

    it('registers tools with navigator.modelContext.registerTool and AbortController signal', () => {
        const registerTool = vi.fn();
        (navigator as any).modelContext = { registerTool };

        const cleanup = registerWebMcpTools();
        const expectedTools = buildWebMcpTools();

        expect(registerTool).toHaveBeenCalledTimes(expectedTools.length);
        for (const call of registerTool.mock.calls) {
            const [tool, options] = call;
            expect(typeof tool.name).toBe('string');
            expect(typeof tool.description).toBe('string');
            expect(tool.inputSchema).toBeDefined();
            expect(typeof tool.execute).toBe('function');
            expect(options?.signal).toBeInstanceOf(AbortSignal);
            expect(options.signal.aborted).toBe(false);
        }

        cleanup();
        const firstSignal = registerTool.mock.calls[0][1].signal as AbortSignal;
        expect(firstSignal.aborted).toBe(true);
    });
});
