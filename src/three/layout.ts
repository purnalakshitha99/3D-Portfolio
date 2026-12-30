// Where projects sit in the tunnel, in world units. The pattern repeats for long lists.
const SPOTS: [number, number][] = [[0, 0], [6.2, 2.4], [-5.4, -2], [4.6, -3], [-6.4, 2.6], [1.5, 3.4]];
export const SPACING = 9;

export const spotOf = (i: number): [number, number] => {
  const [x, y] = SPOTS[i % SPOTS.length];
  return [x, y];
};
/** The point the camera follows, easing from one project to the next. */
export function panAt(position: number, count: number): [number, number] {
  const i = Math.floor(position);
  const f = position - i;
  const t = f * f * (3 - 2 * f);
  const a = spotOf(i);
  const b = spotOf(Math.min(count - 1, i + 1));
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
