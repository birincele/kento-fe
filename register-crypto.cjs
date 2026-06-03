const crypto = require('crypto');

// Polyfill globalThis.crypto globally for older Node.js runtimes (Node 16 / early 18)
if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.getRandomValues) {
  const polyfill = {
    getRandomValues: (array) => {
      if (array) {
        const buffer = Buffer.from(array.buffer, array.byteOffset, array.byteLength);
        crypto.randomFillSync(buffer);
      }
      return array;
    }
  };
  Object.defineProperty(globalThis, 'crypto', {
    value: polyfill,
    writable: true,
    configurable: true
  });
}
