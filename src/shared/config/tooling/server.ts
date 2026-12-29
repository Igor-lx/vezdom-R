const host = "127.0.0.1";
export const devServer = { host, port: 5173, strictPort: true } as const;
// У Vite блокировка процесса хранится в каталоге кэша независимо от порта.
export const e2eServer = { ...devServer, port: 5174 } as const;
export const e2eCacheDir = "node_modules/.vite-e2e";
export const previewServer = { host, port: 4173, strictPort: true } as const;
