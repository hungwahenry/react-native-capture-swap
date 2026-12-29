package com.captureswap

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.view.View
import android.view.ViewGroup
import com.facebook.react.uimanager.BackgroundStyleApplicator

/** The backgrounds visible behind [target], so transparent content blends with them. */
internal class Backdrop(private val target: View) {
  private var views: List<View> = emptyList()
  private var signature = 0

  private val targetLocation = IntArray(2)
  private val location = IntArray(2)

  /** Whether a background changed since the last [render], e.g. on a theme switch. */
  fun hasChanged(): Boolean = computeSignature() != signature

  fun render(): Bitmap {
    val bitmap = Bitmap.createBitmap(target.width, target.height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    canvas.drawColor(Color.BLACK)

    target.getLocationInWindow(targetLocation)
    views = findViewsBehind()
    signature = computeSignature()
    views.forEach { drawBackground(it, canvas) }
    return bitmap
  }

  fun clear() {
    views = emptyList()
    signature = computeSignature()
  }

  private fun drawBackground(view: View, canvas: Canvas) {
    val background = view.background ?: return
    view.getLocationInWindow(location)
    val saved = canvas.save()
    canvas.translate(
      (location[0] - targetLocation[0]).toFloat(),
      (location[1] - targetLocation[1]).toFloat(),
    )
    // A new background has no bounds until its view is first drawn.
    background.setBounds(0, 0, view.width, view.height)
    background.draw(canvas)
    canvas.restoreToCount(saved)
  }

  // Ordered back to front. React Native flattens views, so a visual parent is often
  // an earlier sibling of an ancestor instead of an ancestor.
  private fun findViewsBehind(): List<View> {
    val found = mutableListOf<View>()
    var child = target
    while (true) {
      val parent = child.parent as? ViewGroup ?: break
      for (i in parent.indexOfChild(child) - 1 downTo 0) {
        parent.getChildAt(i)?.takeIf(::isBehindTarget)?.let(found::add)
      }
      if (parent.background != null) found.add(parent)
      child = parent
    }
    return found.asReversed()
  }

  private fun isBehindTarget(view: View): Boolean {
    if (view.visibility != View.VISIBLE || view.background == null) return false
    view.getLocationInWindow(location)
    val dx = location[0] - targetLocation[0]
    val dy = location[1] - targetLocation[1]
    return dx < target.width && dx + view.width > 0 && dy < target.height && dy + view.height > 0
  }

  private fun computeSignature(): Int = views.fold(1) { hash, view ->
    val color = BackgroundStyleApplicator.getBackgroundColor(view) ?: 0
    31 * (31 * hash + System.identityHashCode(view.background)) + color
  }
}
