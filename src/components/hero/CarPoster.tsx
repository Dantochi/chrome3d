/** Shared by the hero and the 3D scene; kept free of three.js so the hero bundle stays small. */

export const MODEL_URL = "/models/car.glb";
export const POSTER_URL = "/models/car-poster.webp";

/** Scroll timeline for the car (0 → 1 over the sticky hero). */
export const TIMING = {
  fill: [0.06, 0.58] as const,
  cool: [0.56, 0.66] as const,
  finish: [0.6, 0.88] as const,
};

/** The finished car as a still, for reduced motion and browsers without WebGL. */
export function CarPoster({ className = "" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={POSTER_URL} alt="" className={`h-full w-full object-contain ${className}`} />;
}
