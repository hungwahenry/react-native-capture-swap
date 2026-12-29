package com.captureswap

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.os.Build
import android.util.Log
import android.view.SurfaceHolder
import android.view.SurfaceView
import android.view.View
import android.view.ViewGroup
import android.view.ViewTreeObserver
import com.facebook.react.uimanager.UIManagerHelper

/**
 * Renders both slots to bitmaps and shows them as a secure surface and a cover, split
 * by [CaptureBlend]. The visible slot stays in the window undrawn, so touch and
 * accessibility work as usual.
 */
class CaptureSwapView(context: Context) :
  ViewGroup(context), SurfaceHolder.Callback, ViewTreeObserver.OnPreDrawListener {

  private val replacementSlot = SlotLayout(context).apply {
    importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
  }
  private val visibleSlot = SlotLayout(context)
  private val mountedChildren = arrayOfNulls<View>(SLOT_COUNT)

  private val cover = CoverView(context)
  private val secureView: SurfaceView? = if (isSwapSupported) createSecureView() else null
  private val backdrop = Backdrop(this)

  private var hasSurface = false
  private var needsRender = true
  private var swapFailed = false
  private var lastReportedActive: Boolean? = null

  // True while captures show the replacement.
  private var isActive = false

  private val swapWanted: Boolean
    get() = secureView != null && swapEnabled && !swapFailed

  var swapEnabled: Boolean = true
    set(value) {
      if (field == value) return
      field = value
      swapFailed = false // toggling retries after a failure
      updateMode()
    }

  init {
    clipChildren = false
    secureView?.let { addView(it) }
    addView(cover)
    addView(replacementSlot)
    addView(visibleSlot)
  }

  fun mountChild(child: View, index: Int) {
    slotFor(index).addView(child)
    mountedChildren[index] = child
    scheduleRender()
  }

  fun unmountChildAt(index: Int) {
    mountedChildren[index]?.let { slotFor(index).removeView(it) }
    mountedChildren[index] = null
    scheduleRender()
  }

  fun mountedChildCount(): Int = mountedChildren.count { it != null }

  fun mountedChildAt(index: Int): View? = mountedChildren.getOrNull(index)

  fun dispose() {
    secureView?.holder?.removeCallback(this)
  }

  private fun slotFor(index: Int): SlotLayout {
    require(index in 0 until SLOT_COUNT) {
      "CaptureSwapView expects exactly two children; render it through <CaptureSwap>."
    }
    return if (index == REPLACEMENT_SLOT) replacementSlot else visibleSlot
  }

  private fun createSecureView() = SurfaceView(context).apply {
    setSecure(true) // must be set before the surface is created
    importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      setSurfaceLifecycle(SurfaceView.SURFACE_LIFECYCLE_FOLLOWS_ATTACHMENT)
    }
    holder.addCallback(this@CaptureSwapView)
  }

  private fun updateMode() {
    secureView?.visibility = if (swapWanted) VISIBLE else GONE
    // React Native ignores requestLayout() from native views, so lay out now.
    layoutChildren(width, height)
    scheduleRender()
    if (!swapWanted) {
      setActive(false)
    } else if (hasSurface) {
      // A hidden surface can outlive the toggle, in which case no callback follows.
      activate()
    }
    reportActive()
  }

  private fun setActive(active: Boolean) {
    if (isActive == active) return
    isActive = active
    invalidate()
  }

  private fun scheduleRender() {
    needsRender = true
    invalidate()
  }

  override fun onDescendantInvalidated(child: View, target: View) {
    super.onDescendantInvalidated(child, target)
    if (child === visibleSlot || child === replacementSlot) needsRender = true
  }

  override fun onPreDraw(): Boolean {
    if (swapWanted && hasSurface && (needsRender || backdrop.hasChanged())) renderFrame()
    return true
  }

  private fun renderFrame(): Boolean {
    if (width == 0 || height == 0) return false
    needsRender = false // drawing an animated child may set it again
    return try {
      val background = backdrop.render()
      val shown = renderSlot(visibleSlot, background)
      val captured = renderSlot(replacementSlot, background)
      CaptureBlend.solve(shown, captured)
      drawSecure(toBitmap(shown)).also { if (it) cover.show(toBitmap(captured)) }
    } catch (e: RuntimeException) {
      // For example, hardware bitmaps can't be drawn in software.
      Log.w(TAG, "Couldn't render the swap; captures will show the visible content.", e)
      swapFailed = true
      post { updateMode() }
      false
    }
  }

  private fun toBitmap(pixels: IntArray): Bitmap =
    Bitmap.createBitmap(pixels, width, height, Bitmap.Config.ARGB_8888)

  private fun drawSecure(bitmap: Bitmap): Boolean {
    val holder = secureView?.holder ?: return false
    val canvas = holder.lockCanvas() ?: return false
    canvas.drawBitmap(bitmap, 0f, 0f, null)
    holder.unlockCanvasAndPost(canvas)
    return true
  }

  private fun renderSlot(slot: View, background: Bitmap): IntArray {
    val bitmap = background.copy(Bitmap.Config.ARGB_8888, true)
    slot.draw(Canvas(bitmap))
    val pixels = IntArray(width * height)
    bitmap.getPixels(pixels, 0, width, 0, 0, width, height)
    bitmap.recycle()
    return pixels
  }

  override fun drawChild(canvas: Canvas, child: View, drawingTime: Long): Boolean =
    when (child) {
      replacementSlot -> false
      visibleSlot -> !isActive && super.drawChild(canvas, child, drawingTime)
      cover -> isActive && super.drawChild(canvas, child, drawingTime)
      else -> super.drawChild(canvas, child, drawingTime)
    }

  override fun surfaceCreated(holder: SurfaceHolder) = Unit

  override fun surfaceChanged(holder: SurfaceHolder, format: Int, width: Int, height: Int) {
    hasSurface = true
    if (!swapWanted) return
    if (isActive) renderFrame() else activate()
  }

  // Keeps the normal content on top until the surface has its first frame.
  private fun activate() {
    if (!renderFrame()) return
    postOnAnimation {
      if (hasSurface && swapWanted) {
        setActive(true)
        reportActive()
      }
    }
  }

  override fun surfaceDestroyed(holder: SurfaceHolder) {
    hasSurface = false
    setActive(false)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    viewTreeObserver.addOnPreDrawListener(this)
    scheduleRender()
    reportActive()
  }

  override fun onDetachedFromWindow() {
    viewTreeObserver.removeOnPreDrawListener(this)
    backdrop.clear()
    super.onDetachedFromWindow()
  }

  // While a surface is pending the final state isn't known, so nothing is reported.
  private fun reportActive() {
    if (!isAttachedToWindow || id == NO_ID) return
    if (!isActive && swapWanted) return
    if (isActive == lastReportedActive) return
    val reactContext = UIManagerHelper.getReactContext(this)
    val dispatcher = UIManagerHelper.getEventDispatcher(reactContext) ?: return
    lastReportedActive = isActive
    dispatcher.dispatchEvent(
      ActiveChangeEvent(UIManagerHelper.getSurfaceId(this), id, isActive)
    )
  }

  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
    layoutChildren(r - l, b - t)
    if (changed) scheduleRender()
  }

  private fun layoutChildren(width: Int, height: Int) {
    val wSpec = MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY)
    val hSpec = MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY)
    for (i in 0 until childCount) {
      val child = getChildAt(i)
      child.measure(wSpec, hSpec)
      child.layout(0, 0, width, height)
    }
  }

  // Children are positioned by React Native, never by Android layout.
  private class SlotLayout(context: Context) : ViewGroup(context) {
    init {
      clipChildren = false
    }

    override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit
  }

  // A real child view, so the window knows this region has content above the surface.
  private class CoverView(context: Context) : View(context) {
    private var bitmap: Bitmap? = null

    init {
      importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO
    }

    fun show(next: Bitmap) {
      bitmap = next
      invalidate()
    }

    override fun onDraw(canvas: Canvas) {
      bitmap?.let { canvas.drawBitmap(it, 0f, 0f, null) }
    }
  }

  companion object {
    private const val TAG = "CaptureSwap"
    private const val SLOT_COUNT = 2
    private const val REPLACEMENT_SLOT = 0

    val isSwapSupported: Boolean
      get() = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
  }
}
