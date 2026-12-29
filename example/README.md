# Example app

A post feed where each ⋯ button appears as the app logo in screenshots and screen recordings.

From the repository root:

```sh
yarn
yarn example start
```

Then, in another terminal:

```sh
yarn example android
```

```sh
cd example && bundle install && bundle exec pod install --project-directory=ios && cd ..
yarn example ios
```

The iOS Simulator doesn't apply capture exclusion, so test iOS captures on a device.
