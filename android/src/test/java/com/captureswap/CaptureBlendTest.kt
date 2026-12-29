package com.captureswap

import kotlin.math.abs
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class CaptureBlendTest {
  private val white = 0xffffffff.toInt()
  private val black = 0xff000000.toInt()
  private val grey = 0xff6b6b73.toInt()
  private val purple = 0xff5b5bd6.toInt()

  @Test
  fun `display always shows the visible colour`() {
    val colors = listOf(white, black, grey, purple, 0xff16161a.toInt(), 0xffff8000.toInt())
    for (shown in colors) for (wanted in colors) {
      val (secure, cover) = solve(shown, wanted)
      assertClose(shown, composite(cover, secure))
    }
  }

  @Test
  fun `captures show a darker replacement exactly`() {
    for (wanted in listOf(black, 0xff808080.toInt(), white)) {
      val (_, cover) = solve(white, wanted)
      assertClose(wanted, composite(cover, black), tolerance = 3)
    }
  }

  @Test
  fun `captures are never brighter than the display`() {
    val (_, cover) = solve(grey, white)
    val captured = composite(cover, black)
    for (shift in SHIFTS) assertTrue(channel(captured, shift) <= channel(grey, shift) + 1)
  }

  @Test
  fun `colour over white is captured as grey`() {
    val (_, cover) = solve(white, purple)
    val captured = composite(cover, black)
    assertEquals(1, SHIFTS.map { channel(captured, it) }.distinct().size)
  }

  @Test
  fun `each pixel is solved independently`() {
    val shown = intArrayOf(white, white, grey, white)
    val captured = intArrayOf(black, white, black, black)
    CaptureBlend.solve(shown, captured)
    assertEquals(solve(white, black), shown[3] to captured[3])
    assertEquals(solve(white, white), shown[1] to captured[1])
    assertEquals(solve(grey, black), shown[2] to captured[2])
  }

  private fun solve(shown: Int, wanted: Int): Pair<Int, Int> {
    val secure = intArrayOf(shown)
    val cover = intArrayOf(wanted)
    CaptureBlend.solve(secure, cover)
    return secure[0] to cover[0]
  }

  private fun composite(cover: Int, below: Int): Int {
    val alpha = (cover ushr 24) / 255f
    return SHIFTS.fold(0xff) { color, shift ->
      val value = channel(cover, shift) * alpha + channel(below, shift) * (1 - alpha)
      (color shl 8) or Math.round(value)
    }
  }

  private fun assertClose(expected: Int, actual: Int, tolerance: Int = 1) {
    for (shift in SHIFTS) {
      val difference = abs(channel(expected, shift) - channel(actual, shift))
      assertTrue("${hex(expected)} vs ${hex(actual)}", difference <= tolerance)
    }
  }

  private fun channel(color: Int, shift: Int): Int = color shr shift and 0xff

  private fun hex(color: Int): String = Integer.toHexString(color)

  private companion object {
    val SHIFTS = listOf(16, 8, 0)
  }
}
