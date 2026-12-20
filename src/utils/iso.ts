export type Vec3 = [number, number, number];
export type Vec2 = [number, number];

const COS30 = 0.8660254;
const SIN30 = 0.5;

export interface IsoProjector {
  pt: (x: number, y: number, z?: number) => Vec2;
  poly: (points: Vec3[]) => string;
  box: (
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number
  ) => {
    top: string;
    left: string;
    right: string;
  };
}

/**
 * Creates a true 30-degree isometric projector.
 * +x goes down-right, +y goes down-left, +z goes straight up.
 */
export function createIsoProjector(
  originX: number,
  originY: number,
  scale: number
): IsoProjector {
  const pt = (x: number, y: number, z = 0): Vec2 => [
    Number((originX + (x - y) * COS30 * scale).toFixed(2)),
    Number((originY + (x + y) * SIN30 * scale - z * scale).toFixed(2)),
  ];

  const poly = (points: Vec3[]): string =>
    points
      .map(([x, y, z]) => {
        const [sx, sy] = pt(x, y, z);
        return `${sx},${sy}`;
      })
      .join(' ');

  const box = (
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number
  ) => {
    const top = poly([
      [x, y, z + dz],
      [x + dx, y, z + dz],
      [x + dx, y + dy, z + dz],
      [x, y + dy, z + dz],
    ]);
    // Faces +y (front-left)
    const left = poly([
      [x, y + dy, z],
      [x + dx, y + dy, z],
      [x + dx, y + dy, z + dz],
      [x, y + dy, z + dz],
    ]);
    // Faces +x (front-right)
    const right = poly([
      [x + dx, y, z],
      [x + dx, y + dy, z],
      [x + dx, y + dy, z + dz],
      [x + dx, y, z + dz],
    ]);
    return { top, left, right };
  };

  return { pt, poly, box };
}
