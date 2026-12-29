package com.captureswap

import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/**
 * Splits two images into a secure layer and a translucent cover drawn above it.
 *
 * On screen, cover + (1 - alpha) * secure equals the visible image. Captures
 * replace the secure layer with black, leaving only the cover: the replacement.
 *
 * A captured pixel can't be brighter than the one on screen, so the screen is kept
 * exact and the capture uses the closest colour that is possible.
 */
internal object CaptureBlend {
  private const val STEPS = 51

  /** Overwrites [shown] with the secure layer and [captured] with the cover. */
  fun solve(shown: IntArray, captured: IntArray) {
    val p = FloatArray(3)
    val r = FloatArray(3)
    var lastShown = 0
    var lastCaptured = 0
    var secure = 0
    var cover = 0
    for (i in shown.indices) {
      // Icons are mostly flat colour, so reuse the previous pixel's solution.
      if (i == 0 || shown[i] != lastShown || captured[i] != lastCaptured) {
        lastShown = shown[i]
        lastCaptured = captured[i]
        unpack(lastShown, p)
        unpack(lastCaptured, r)
        val alpha = bestAlpha(p, r)
        val rest = 1 - alpha
        for (c in 0..2) {
          val value = reachable(p[c], r[c], alpha)
          p[c] = if (rest > 0) (p[c] - value) / rest else 0f
          r[c] = if (alpha > 0) value / alpha else 0f
        }
        secure = pack(1f, p)
        cover = pack(alpha, r)
      }
      shown[i] = secure
      captured[i] = cover
    }
  }

  private fun bestAlpha(p: FloatArray, r: FloatArray): Float {
    var best = 0f
    var bestError = Float.MAX_VALUE
    for (step in 0..STEPS) {
      val alpha = step.toFloat() / STEPS
      var error = 0f
      for (c in 0..2) error += abs(reachable(p[c], r[c], alpha) - r[c])
      if (error < bestError - 1e-4f) {
        bestError = error
        best = alpha
      }
    }
    return best
  }

  /** The closest capturable value to [wanted] that still displays as [shown]. */
  private fun reachable(shown: Float, wanted: Float, alpha: Float): Float =
    min(max(wanted, shown - (1 - alpha)), min(shown, alpha))

  private fun unpack(color: Int, out: FloatArray) {
    out[0] = (color shr 16 and 0xff) / 255f
    out[1] = (color shr 8 and 0xff) / 255f
    out[2] = (color and 0xff) / 255f
  }

  private fun pack(alpha: Float, c: FloatArray): Int =
    (byte(alpha) shl 24) or (byte(c[0]) shl 16) or (byte(c[1]) shl 8) or byte(c[2])

  private fun byte(value: Float): Int = (value.coerceIn(0f, 1f) * 255).roundToInt()
}
