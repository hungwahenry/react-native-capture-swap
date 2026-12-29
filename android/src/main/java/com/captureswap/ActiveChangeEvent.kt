package com.captureswap

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.facebook.react.uimanager.events.Event

internal class ActiveChangeEvent(
  surfaceId: Int,
  viewId: Int,
  private val active: Boolean,
) : Event<ActiveChangeEvent>(surfaceId, viewId) {

  override fun getEventName(): String = "topActiveChange"

  override fun canCoalesce(): Boolean = false

  override fun getEventData(): WritableMap =
    Arguments.createMap().apply { putBoolean("active", active) }
}
