import { classNames } from '../utils/format';
import './capsule.css';

/**
 * The tablet/capsule watermark used on the teal surfaces in the Figma design.
 *
 * Both the capsule and its seam carry the same transform matrix
 * [0.788, -0.616; 0.616, 0.788] — a 38° clockwise rotation in screen space.
 *
 * The seam runs across the middle of the capsule, full body width.
 *
 *   Hero banner → 120 × 220, 14px stroke, white @ 10%, with seam
 *   Login aside → 220 × 400, 24px stroke, white @ 8%,  no seam
 */
export function CapsuleMark({
  width = 120,
  height = 220,
  stroke = 14,
  opacity = 0.1,
  seam = true,
  className,
  style,
}: {
  width?: number;
  height?: number;
  stroke?: number;
  opacity?: number;
  seam?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const tint = `rgba(255, 255, 255, ${opacity})`;

  return (
    <span
      aria-hidden="true"
      className={classNames('capsule-mark', seam && 'capsule-mark--seam', className)}
      style={{
        width,
        height,
        borderWidth: stroke,
        borderColor: tint,
        // ::after is positioned against the padding box, so discount the border
        // to span the full outer width and sit on the capsule's centre line.
        ['--seam-left' as string]: `${-stroke}px`,
        ['--seam-top' as string]: `${height / 2 - stroke - stroke / 2}px`,
        ['--seam-w' as string]: `${width}px`,
        ['--seam-h' as string]: `${stroke}px`,
        ['--seam-color' as string]: tint,
        ...style,
      }}
    />
  );
}
