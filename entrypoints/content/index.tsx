import { createShadowRootUi, defineContentScript } from '#imports';
import { createRoot } from 'react-dom/client';
import { Overlay } from './Overlay';
import './style.css';

export default defineContentScript({
  matches: ['<all_urls>'],
  // Bơm CSS vào Shadow DOM thay vì vào trang web
  cssInjectionMode: 'ui',

  async main(ctx) {
    const ui = await createShadowRootUi(ctx, {
      name: 'ai-translate-overlay',
      position: 'overlay',
      zIndex: 2147483647,
      onMount(container, _shadow, host) {
        const root = createRoot(container);
        root.render(<Overlay host={host} />);
        return root;
      },
      onRemove: (root) => root?.unmount(),
    });
    ui.mount();
  },
});
