# Mochi

Beautiful toast notifications for React. Gooey SVG morphing animations, physics-based springs, and a tiny footprint.

## Features

- **Gooey morph animations** -- pill expands into full toast with organic SVG transitions
- **Physics-based springs** -- squish effects and natural motion
- **Tiny** -- ~5KB gzipped
- **Themeable** -- light, dark, and system themes with white, black, and mocha color palettes
- **Toast types** -- success, error, warning, info, loading, promise
- **Rich content** -- description expansion, action buttons, custom JSX
- **Swipe to dismiss**
- **Accessible** -- ARIA live regions and keyboard navigation
- **React Native** -- also available as `mochi-native`

## Installation

```bash
npm install mochi
# or
pnpm add mochi
# or
yarn add mochi
```

## Quick Start

Add the `Toaster` component to your app layout:

```tsx
import { Toaster } from 'mochi';
import 'mochi/styles.css';

export default function App({ children }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
```

Then call `toast()` from anywhere:

```tsx
import { toast } from 'mochi';

toast('Event created');
toast.success('Changes saved');
toast.error('Something went wrong');
toast('Event created', {
  description: 'Monday, January 3rd at 6:00 PM',
});
toast.promise(fetchData(), {
  loading: 'Loading...',
  success: 'Done!',
  error: 'Failed',
});
toast('File uploaded', {
  action: { label: 'Undo', onClick: () => console.log('Undo') },
});
```

## Toaster Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `position` | `string` | `'bottom-right'` | Toast position |
| `theme` | `'light' \| 'dark' \| 'system'` | `'light'` | Color theme |
| `color` | `'white' \| 'black' \| 'mocha'` | `'white'` | Toast background color |
| `duration` | `number` | `4000` | Auto-dismiss time in ms |
| `offset` | `number \| object` | -- | Edge offset |
| `preset` | `string` | -- | Animation preset name |
| `hotkey` | `string[]` | `['altKey', 'KeyT']` | Keyboard shortcut |

## toast() API

```ts
toast(message, options?)
toast.success(message, options?)
toast.error(message, options?)
toast.warning(message, options?)
toast.info(message, options?)
toast.loading(message, options?)
toast.promise(promise, { loading, success, error })
toast.custom(jsx)
toast.dismiss(id?)
```

### Options

| Option | Type | Description |
|--------|------|-------------|
| `description` | `string` | Additional text below the message |
| `duration` | `number` | Override auto-dismiss time |
| `position` | `string` | Override toast position |
| `action` | `{ label, onClick }` | Action button |
| `icon` | `ReactNode` | Custom icon |
| `dismissible` | `boolean` | Allow manual dismiss |
| `onAutoClose` | `(toast) => void` | Callback on auto-dismiss |
| `onDismiss` | `(toast) => void` | Callback on manual dismiss |

## React Native

```bash
npm install mochi-native
```

See the [mochi-native](./packages/mochi-native) package for setup and usage.

## Credits

Mochi is inspired by [Sonner](https://sonner.emilkowal.ski) by Emil Kowalski and [Goey Toast](https://github.com/gunnartorfis/goey-toast) by Gunnar Torfi Steinarsson.

## License

[MIT](./LICENSE)
