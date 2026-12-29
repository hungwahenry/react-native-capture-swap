package com.captureswap

import android.os.Build
import android.view.WindowManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.bridge.WritableMap
import com.facebook.react.module.annotations.ReactModule

@ReactModule(name = NativeCaptureSwapSpec.NAME)
class CaptureSwapModule(reactContext: ReactApplicationContext) :
  NativeCaptureSwapSpec(reactContext) {

  override fun getCapability(): WritableMap =
    Arguments.createMap().apply {
      if (CaptureSwapView.isSwapSupported) {
        putString("level", "selective")
        putString("substitution", "replacement")
        putString("mechanism", "android-secure-blend")
        putString(
          "reason",
          "Captured pixels can't be brighter than the visible content shown on screen."
        )
      } else {
        putString("level", "window-protected")
        putString("substitution", "redaction")
        putString("mechanism", "android-flag-secure")
        putString(
          "reason",
          "Swapping needs Android 11 (API 30). Use " +
            "setWindowProtectionEnabled(true) to protect the whole window."
        )
      }
      putString("platformVersion", Build.VERSION.SDK_INT.toString())
      putBoolean("experimental", false)
    }

  override fun setWindowProtectionEnabled(enabled: Boolean): Boolean {
    val activity = reactApplicationContext.currentActivity ?: return false
    UiThreadUtil.runOnUiThread {
      if (enabled) {
        activity.window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
      } else {
        activity.window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
      }
    }
    return true
  }
}
