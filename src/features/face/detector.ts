import type { FaceDetector } from '@mediapipe/tasks-vision';
import type { Box } from './cropMath';

/** All detected face boxes, in source pixels. */
export function detectFaces(detector: FaceDetector, image: ImageBitmap): Box[] {
  const { detections } = detector.detect(image);
  const boxes: Box[] = [];
  for (const d of detections) {
    const b = d.boundingBox;
    if (b && b.width > 0 && b.height > 0) boxes.push({ x: b.originX, y: b.originY, w: b.width, h: b.height });
  }
  return boxes;
}
