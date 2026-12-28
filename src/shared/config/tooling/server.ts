// Vite и Playwright должны работать с одним и тем же адресом.
const host = "127.0.0.1";
export const devServer = { host, port: 5173, strictPort: true } as const;
export const previewServer = { host, port: 4173, strictPort: true } as const;
