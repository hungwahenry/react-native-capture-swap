package com.captureswap

import android.view.View
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.viewmanagers.CaptureSwapViewManagerDelegate
import com.facebook.react.viewmanagers.CaptureSwapViewManagerInterface

@ReactModule(name = CaptureSwapViewManager.NAME)
class CaptureSwapViewManager :
  ViewGroupManager<CaptureSwapView>(),
  CaptureSwapViewManagerInterface<CaptureSwapView> {

  private val delegate = CaptureSwapViewManagerDelegate(this)

  override fun getDelegate(): ViewManagerDelegate<CaptureSwapView> = delegate

  override fun getName(): String = NAME

  override fun createViewInstance(context: ThemedReactContext): CaptureSwapView =
    CaptureSwapView(context)

  @ReactProp(name = "enabled", defaultBoolean = true)
  override fun setEnabled(view: CaptureSwapView, value: Boolean) {
    view.swapEnabled = value
  }

  // Children are routed into slots: 0 = replacement, 1 = visible.

  override fun addView(parent: CaptureSwapView, child: View, index: Int) {
    parent.mountChild(child, index)
  }

  override fun getChildCount(parent: CaptureSwapView): Int = parent.mountedChildCount()

  override fun getChildAt(parent: CaptureSwapView, index: Int): View? = parent.mountedChildAt(index)

  override fun removeViewAt(parent: CaptureSwapView, index: Int) {
    parent.unmountChildAt(index)
  }

  override fun onDropViewInstance(view: CaptureSwapView) {
    view.dispose()
    super.onDropViewInstance(view)
  }

  companion object {
    const val NAME = "CaptureSwapView"
  }
}
