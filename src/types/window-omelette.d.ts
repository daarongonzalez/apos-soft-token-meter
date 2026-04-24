/** Optional host bridge used when the design canvas runs inside Omelette preview. */
interface Window {
  omelette?: {
    writeFile: (path: string, contents: string) => Promise<void>;
  };
}
