import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Jasmine put every spy back when its spec ended, and the specs were written counting on it.
    restoreMocks: true,
    // Fake only the clocks jasmine.clock() used to fake. Vitest's default also freezes
    // requestAnimationFrame and performance.now, which the frame-driven specs need running.
    fakeTimers: {
      toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date'],
    },
  },
});
