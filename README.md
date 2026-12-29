# react-native-capture-swap

Show one UI to the user and a different UI in screenshots and screen recordings.

## Platform behaviour

| Platform | What captures show in place of `visible` | Mechanism |
| --- | --- | --- |
| iOS | `replacement` | UIKit's secure text entry canvas (undocumented, see caveats) |
| Android 11+ (API 30) | `replacement`, within a [brightness limit](#designing-for-android) | A secure `SurfaceView` blended with a translucent cover (public APIs) |
| Android 10 and below | Nothing is excluded | Optional whole-window `FLAG_SECURE` via `setWindowProtectionEnabled` |

## Installation

```sh
npm install react-native-capture-swap
```

Requires React Native 0.82 or later (New Architecture). With Expo, use a development build, because Expo Go can't load the native code.

## Usage

```tsx
import { CaptureSwap } from 'react-native-capture-swap';

<CaptureSwap
  style={{ width: 32, height: 32 }}
  visible={<OptionsButton onPress={openMenu} />}
  replacement={<Logo />}
/>;
```

The user sees and can tap `visible`. Screenshots and recordings show `replacement`. Both fill the component, so give it a size.

### Props

| Prop | Type | Description |
| --- | --- | --- |
| `visible` | `ReactNode` | Shown to the user. |
| `replacement` | `ReactNode` | Shown in captures. Ignores touches and screen readers. |
| `enabled` | `boolean` | Turns the swap on or off. Defaults to `true`. |
| `onActiveChange` | `(active: boolean) => void` | Called once the state is known, then on every change. `false` means captures show `visible`. |

All `View` props except `children` are also accepted.

If the swap can't start, `visible` is shown normally and `onActiveChange` receives `false`. Turning `enabled` off and on tries again.

### Checking support

```tsx
import { getCaptureSwapCapability } from 'react-native-capture-swap';

const canSwap = getCaptureSwapCapability().substitution === 'replacement';
```

| Field | Values |
| --- | --- |
| `level` | `selective`, `window-protected` or `unsupported` |
| `substitution` | `replacement`, `redaction` (black) or `none` |
| `experimental` | `true` when relying on undocumented platform behaviour |
| `mechanism`, `reason`, `platformVersion` | Details for logging |

### Blocking captures of the whole window

```tsx
import { setWindowProtectionEnabled } from 'react-native-capture-swap';

setWindowProtectionEnabled(true); // Android FLAG_SECURE; returns false on iOS
```

## Designing for Android

Android paints secure layers black in captures. The library draws a translucent cover above a secure layer so that the two blend into `visible` on screen, while captures keep only the cover: `replacement`.

This means **a captured pixel can't be brighter than the pixel on screen**. What the user sees is always exact; the capture uses the closest colour possible.

- **On light backgrounds**, use a black or grey replacement. Colours turn grey over white.
- **On dark backgrounds**, give `visible` a lighter fill, such as a grey circle behind the icon. A white logo directly on a dark page can't be captured.
- **Keep dark details of `visible` over dark areas of `replacement`**, or they show faintly in the capture.

Both are rendered to images and redrawn when they change, so this suits icons and small controls rather than large or constantly animating content. Content that can't be drawn in software, such as hardware bitmaps, falls back to being shown normally and reports `active: false`.

## Caveats

- **On iOS, `visible` must be opaque** and cover the replacement, otherwise the replacement shows through to the user.
- **iOS relies on undocumented UIKit behaviour.** Apple doesn't document it, says it may change in any release, and considers it outside the intended use of `isSecureTextEntry` (App Store Review Guideline 2.5.1). The library verifies the canvas at runtime and falls back to showing `visible` normally if it's missing. The Simulator doesn't apply the exclusion; test on devices.
- **The Android swap hides nothing securely.** Traces of `visible` can remain in the capture, so don't use it for sensitive data.
- Verify the actual captured images on physical devices for every OS version you support.

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT
