# react-native-capture-swap

Show your logo in screenshots, like X (Twitter) and Threads.

Take a screenshot of a post on X or Threads, and the ⋯ menu button is replaced by the app's logo. This library does the same for React Native and Expo apps: **you choose what people see on screen, and what appears instead in screenshots and screen recordings.**

| On screen | In a screenshot or recording |
| --- | --- |
| ⋯ menu button | Your logo |
| Follow button | Your app's name |
| Share icon | Your @handle |

```tsx
<CaptureSwap
  style={{ width: 32, height: 32 }}
  visible={<OptionsButton onPress={openMenu} />}
  replacement={<Logo />}
/>
```

The button keeps working as normal. The swap is already in place before the screenshot is taken, so nothing flickers and there is no screenshot listener.

- Works on iOS and Android
- Covers screenshots and screen recordings
- Supports Expo development builds and bare React Native

## Installation

```sh
npm install react-native-capture-swap
```

Requires React Native 0.82 or later (New Architecture). With Expo, use a development build, because Expo Go can't load the native code.

## Usage

```tsx
import { Pressable, Text, View } from 'react-native';
import { CaptureSwap } from 'react-native-capture-swap';

export function PostMenu({ onPress }: { onPress: () => void }) {
  return (
    <CaptureSwap
      style={{ width: 32, height: 32 }}
      visible={
        <Pressable onPress={onPress} style={{ flex: 1, backgroundColor: 'white' }}>
          <Text style={{ textAlign: 'center', lineHeight: 32 }}>⋯</Text>
        </Pressable>
      }
      replacement={
        <View style={{ flex: 1, borderRadius: 16, backgroundColor: 'black' }} />
      }
    />
  );
}
```

`visible` and `replacement` can be any components. Both fill the `CaptureSwap`, so give it a size.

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

## Platform support

| Platform | Swap | How it works |
| --- | --- | --- |
| iOS | Yes | `visible` sits in the part of a password field that iOS leaves out of captures, with `replacement` behind it. |
| Android 11 and later | Yes, with [colour limits](#designing-for-android) | `replacement` is blended with a secure layer to look like `visible`. Captures turn that layer black, leaving `replacement`. |
| Android 10 and earlier | No | `visible` is shown in captures. |

## Designing for Android

On Android, **a captured pixel can't be brighter than the pixel on screen**. What the user sees is always exact; the capture uses the closest colour possible.

- **On light backgrounds**, use a black or grey replacement. Colours turn grey over white.
- **On dark backgrounds**, give `visible` a lighter fill, such as a grey circle behind the icon. A white logo directly on a dark page can't be captured.
- **Keep dark details of `visible` over dark areas of `replacement`**, or they show faintly in the capture.

Both are rendered to images and redrawn when they change, so this suits icons and small controls rather than large or constantly animating content. Content that can't be drawn in software, such as hardware bitmaps, falls back to being shown normally and reports `active: false`.

## Caveats

- **On iOS, `visible` must be opaque** and cover the replacement, otherwise the replacement shows through to the user.
- **iOS relies on undocumented UIKit behaviour.** Apple doesn't document it, says it may change in any release, and considers it outside the intended use of `isSecureTextEntry` (App Store Review Guideline 2.5.1). The library verifies the canvas at runtime and falls back to showing `visible` normally if it's missing. The Simulator doesn't apply the exclusion; test on devices.
- **The Android swap hides nothing securely.** Traces of `visible` can remain in the capture, so don't use it for sensitive data.
- Verify the actual captured images on physical devices for every OS version you support.

## FAQ

**Can I replace the ⋯ button with my logo in screenshots, like X and Threads?**
Yes, that is what this library is for.

**Does it block screenshots?**
No. Screenshots work as usual, with one part of the screen swapped. To block captures of the whole window on Android, use `setWindowProtectionEnabled`.

**Can I use it to hide private information?**
No. It is made for branding, and traces of the original can remain in Android captures.

**Why don't I see the swap in the iOS Simulator?**
The Simulator doesn't apply it. Test on a real iPhone.

**Does it work in Expo Go?**
No. Use a development build.

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT

Not affiliated with X or Threads.
