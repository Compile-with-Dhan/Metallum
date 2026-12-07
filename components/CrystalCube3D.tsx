export function CrystalCube3D() {
  return (
    <div
      aria-hidden="true"
      className="cube-scene card-3d hidden shrink-0 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-bg)] p-7 sm:flex"
    >
      <div className="cube-3d">
        <div className="cube-face cube-face-front" />
        <div className="cube-face cube-face-back" />
        <div className="cube-face cube-face-right" />
        <div className="cube-face cube-face-left" />
        <div className="cube-face cube-face-top" />
        <div className="cube-face cube-face-bottom" />
        <div className="cube-inner">
          <div className="cube-inner-face cube-inner-front" />
          <div className="cube-inner-face cube-inner-back" />
          <div className="cube-inner-face cube-inner-right" />
          <div className="cube-inner-face cube-inner-left" />
          <div className="cube-inner-face cube-inner-top" />
          <div className="cube-inner-face cube-inner-bottom" />
        </div>
      </div>
    </div>
  );
}
