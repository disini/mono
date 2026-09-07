import { expect, mock, test } from 'bun:test'
import { dragForWindowing } from '@/control/dragModes'
import type NiiVue from '@/NVControlBase'

function controller(robustMax = 100, calMin = 0, calMax = 100) {
  const volume = { robustMin: 0, robustMax, calMin, calMax }
  const emit = mock(() => {})
  const updateGLVolume = mock(async () => {})
  const ctrl = {
    model: { getVolumes: () => [volume] },
    emit,
    updateGLVolume,
  } as unknown as NiiVue
  return { ctrl, volume, emit, updateGLVolume }
}

test('windowing updates the window and GPU once', () => {
  const { ctrl, volume, emit, updateGLVolume } = controller()
  dragForWindowing(ctrl, 10, -10)
  expect(volume.calMin).toBe(2.5)
  expect(volume.calMax).toBe(107.5)
  expect(emit).toHaveBeenCalledTimes(1)
  expect(updateGLVolume).toHaveBeenCalledTimes(1)
  expect(updateGLVolume).toHaveBeenCalledWith(true)
})

test('windowing skips unchanged and non-finite windows', () => {
  const { ctrl, volume, emit, updateGLVolume } = controller()
  dragForWindowing(ctrl, 0, 0)
  volume.robustMax = Number.NaN
  dragForWindowing(ctrl, 10, 10)
  volume.robustMax = 100
  volume.calMin = Number.NaN
  dragForWindowing(ctrl, 10, 10)
  expect(emit).not.toHaveBeenCalled()
  expect(updateGLVolume).not.toHaveBeenCalled()
})

test('windowing allows subunit widths for fractional data', () => {
  const { ctrl, volume, updateGLVolume } = controller(0.5, 0.1, 0.2)
  dragForWindowing(ctrl, -20, 0)
  expect(volume.calMax - volume.calMin).toBeCloseTo(0.05)
  expect(updateGLVolume).toHaveBeenCalledTimes(1)
})
