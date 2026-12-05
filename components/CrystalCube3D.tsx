export function CrystalCube3D() {
  return (
    <div
      aria-hidden="true"
      className="cube-scene hidden shrink-0 items-center justify-center p-4 sm:flex"
    >
      <div className="cube-3d">
        <div className="cube-face cube-face-front" />
        <div className="cube-face cube-face-back" />
        <div className="cube-face cube-face-right" />
        <div className="cube-face cube-face-left" />
        <div className="cube-face cube-face-top" />
        <div className="cube-face cube-face-bottom" />
      </div>
    </div>
  );
}
