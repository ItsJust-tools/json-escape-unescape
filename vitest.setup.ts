import '@testing-library/jest-dom/vitest';

// Prevent jsdom navigation errors from anchor clicks in export tests
const originalClick = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function click(this: HTMLAnchorElement) {
  if (this.href?.startsWith('blob:')) {
    return;
  }
  return originalClick.call(this);
};

if (!Blob.prototype.text) {
  Object.defineProperty(Blob.prototype, 'text', {
    value: function text(this: Blob): Promise<string> {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(this);
      });
    },
    writable: true,
    configurable: true,
  });
}

// jsdom (v31+) provides a broken/no-op URL.createObjectURL that reads an
// internal Blob `_buffer` and throws. Always replace it with a lightweight
// mock so image-export tests can resolve img.src without touching jsdom internals.
let objectUrlCounter = 0;
Object.defineProperty(URL, 'createObjectURL', {
  value: function createObjectURL(): string {
    return `blob:mock-object-url-${objectUrlCounter++}`;
  },
  writable: true,
  configurable: true,
});
Object.defineProperty(URL, 'revokeObjectURL', {
  value: function revokeObjectURL(): void {},
  writable: true,
  configurable: true,
});
