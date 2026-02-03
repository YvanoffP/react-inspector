declare global {
  interface Window {
    __REACT_DEVTOOLS_GLOBAL_HOOK__: any;
    __REACT_DEVTOOLS_TARGET_WINDOW__: any;
  }
}

interface DebugSource {
  columnNumber?: number;
  fileName?: string;
  lineNumber?: number;
}

// TODO Refactoring needed ref react/packages/react-devtools-shared/src/backend/agent.js getBestMatchingRendererInterface
export const checkDevtoolsGlobalHook = (): boolean =>
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ &&
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers &&
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers.size > 0 &&
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers.values().length > 0;

export const findFiberByHostInstance = (
  target: HTMLElement
): { _debugSource: DebugSource } | null => {
  if (!checkDevtoolsGlobalHook()) return null;
  const renderers = window.__REACT_DEVTOOLS_GLOBAL_HOOK__.renderers;

  // Try all available renderers
  for (const [, renderer] of renderers.entries()) {
    if (!renderer?.findFiberByHostInstance) continue;

    const fiber = renderer.findFiberByHostInstance(target);
    if (fiber && fiber._debugSource) {
      return fiber;
    }
  }

  return null;
};

export const applyPathMappings = (path: string, pathMappings: string): string => {
  if (!path || !pathMappings) return path;

  const lines = pathMappings.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const [from, to] = trimmed.split('|');
    if (from && to && path.startsWith(from.trim())) {
      return path.replace(from.trim(), to.trim());
    }
  }

  return path;
};

export const getEditorLink = (
  openInEditorUrl: string,
  debugSource: DebugSource,
  pathMappings: string = ''
) => {
  const { columnNumber, lineNumber } = debugSource;
  const fileName = applyPathMappings(debugSource.fileName || '', pathMappings);

  return openInEditorUrl
    .replace("{path}", fileName)
    .replace("{line}", lineNumber ? lineNumber.toString() : "0")
    .replace("{column}", columnNumber ? columnNumber.toString() : "0");
};

export {};
