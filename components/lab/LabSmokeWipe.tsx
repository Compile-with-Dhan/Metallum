export function LabSmokeWipe() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden motion-reduce:hidden"
    >
      <div
        style={{
          opacity: "var(--lab-s1-op, 0)",
          transform: "translate3d(var(--lab-s1-x, -110%), 0, 0)",
        }}
        className="absolute inset-y-0 -left-1/4 w-[150%] will-change-transform"
      >
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <polygon
            points="0,0 920,0 1160,800 0,800"
            fill="#14181D"
            fillOpacity="0.92"
          />
          <line
            x1="880"
            y1="0"
            x2="1120"
            y2="800"
            stroke="#FF6A1A"
            strokeOpacity="0.5"
            strokeWidth="2"
          />
        </svg>
      </div>

      <div
        style={{
          opacity: "var(--lab-s2-op, 0)",
          transform: "translate3d(var(--lab-s2-x, 110%), 0, 0)",
        }}
        className="absolute inset-y-0 -left-1/4 w-[150%] will-change-transform"
      >
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <polygon
            points="160,0 1200,0 1200,800 40,800"
            fill="#0B0D10"
            fillOpacity="0.88"
          />
          <line
            x1="180"
            y1="0"
            x2="60"
            y2="800"
            stroke="#FF6A1A"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      <div
        style={{
          opacity: "var(--lab-s3-op, 0)",
          transform: "translate3d(0, var(--lab-s3-y, 100%), 0)",
        }}
        className="hidden sm:block absolute inset-0 will-change-transform"
      >
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <polygon
            points="0,120 1200,0 1200,720 0,800"
            fill="#14181D"
            fillOpacity="0.72"
          />
          <line
            x1="120"
            y1="760"
            x2="1080"
            y2="40"
            stroke="#98A1AD"
            strokeOpacity="0.3"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      <div
        style={{
          opacity: "var(--lab-s4-op, 0)",
          transform: "translate3d(var(--lab-s4-x, -80%), 0, 0)",
        }}
        className="hidden sm:block absolute inset-0 will-change-transform"
      >
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <line
            x1="80"
            y1="140"
            x2="1120"
            y2="280"
            stroke="#FF6A1A"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          <line
            x1="200"
            y1="520"
            x2="1180"
            y2="410"
            stroke="#FF6A1A"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}
