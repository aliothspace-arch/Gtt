package com.example.service

import kotlin.math.abs
import kotlin.math.max

/**
 * Pure, testable kinematic physics for Android AccessibilityService Wand drags:
 * - High-cadence stroke duration (24ms vs legacy 45ms)
 * - Velocity-preserving keepalive interval (240ms) to avoid killing VelocityTracker inertia
 * - Ballistic end-of-drag fling tail when user sweeps horizontally to switch launcher/app screens
 */
object WandDragPhysics {
  const val START_STROKE_DURATION_MS = 28L
  const val SEGMENT_DURATION_MS = 24L
  const val NORMAL_END_DURATION_MS = 28L
  const val KEEPALIVE_INTERVAL_MS = 240L
  const val FLING_TAIL_DURATION_MS = 65L

  const val MIN_SCREEN_SWITCH_DX_RATIO = 0.22f
  const val FAST_FLING_DX_RATIO = 0.14f
  const val MIN_FLING_VELOCITY_RATIO_PER_SEC = 0.45f

  data class DragEndStrokePlan(
    val targetPx: Float,
    val targetPy: Float,
    val durationMs: Long,
    val hasFlingTail: Boolean,
  )

  fun updateDragVelocity(
    prevVx: Float,
    prevVy: Float,
    dx: Float,
    dy: Float,
    dtMs: Long,
  ): Pair<Float, Float> {
    if (dtMs <= 0L) return prevVx to prevVy
    val dtSec = (dtMs / 1000f).coerceIn(0.012f, 0.25f)
    val instVx = dx / dtSec
    val instVy = dy / dtSec
    return (prevVx * 0.45f + instVx * 0.55f) to (prevVy * 0.45f + instVy * 0.55f)
  }

  fun decayVelocity(
    vx: Float,
    vy: Float,
    idleMs: Long,
  ): Pair<Float, Float> {
    if (idleMs <= 20L) return vx to vy
    if (idleMs >= 260L) return 0f to 0f
    val decay = (1f - (idleMs - 20L) / 240f).coerceIn(0f, 1f)
    return (vx * decay) to (vy * decay)
  }

  fun planDragEndStroke(
    startPx: Float,
    startPy: Float,
    endPx: Float,
    endPy: Float,
    vxPxPerSec: Float,
    vyPxPerSec: Float,
    boundsLeft: Float,
    boundsTop: Float,
    boundsRight: Float,
    boundsBottom: Float,
  ): DragEndStrokePlan {
    val width = (boundsRight - boundsLeft).coerceAtLeast(320f)
    val height = (boundsBottom - boundsTop).coerceAtLeast(480f)
    val clampedEndX = endPx.coerceIn(boundsLeft + 1f, boundsRight - 1f)
    val clampedEndY = endPy.coerceIn(boundsTop + 1f, boundsBottom - 1f)

    val totalDx = clampedEndX - startPx
    val totalDy = clampedEndY - startPy
    val absDx = abs(totalDx)
    val absDy = abs(totalDy)
    val dxRatio = absDx / width

    val isHorizontalDominant = absDx > absDy * 1.25f
    val hasAlignedFastVelocity =
      abs(vxPxPerSec) >= width * MIN_FLING_VELOCITY_RATIO_PER_SEC && (vxPxPerSec * totalDx > 0f)
    val crossedSwitchThreshold =
      dxRatio >= MIN_SCREEN_SWITCH_DX_RATIO ||
        (dxRatio >= FAST_FLING_DX_RATIO && hasAlignedFastVelocity)
    val velocityOpposesIntent =
      abs(vxPxPerSec) >= width * 0.65f && (vxPxPerSec * totalDx < 0f) && abs(vyPxPerSec) <= abs(vxPxPerSec)

    if (!isHorizontalDominant || !crossedSwitchThreshold || velocityOpposesIntent) {
      return DragEndStrokePlan(
        targetPx = clampedEndX,
        targetPy = clampedEndY,
        durationMs = NORMAL_END_DURATION_MS,
        hasFlingTail = false,
      )
    }

    val dir = if (totalDx < 0f) -1f else 1f
    val hardMinX = boundsLeft + width * 0.04f
    val hardMaxX = boundsRight - width * 0.04f
    val tailSpan = max(width * 0.18f, absDx * 0.35f).coerceAtMost(width * 0.36f)
    val flingX = (clampedEndX + dir * tailSpan).coerceIn(hardMinX, hardMaxX)

    return DragEndStrokePlan(
      targetPx = flingX,
      targetPy = clampedEndY,
      durationMs = FLING_TAIL_DURATION_MS,
      hasFlingTail = abs(flingX - clampedEndX) >= 4f,
    )
  }
}
