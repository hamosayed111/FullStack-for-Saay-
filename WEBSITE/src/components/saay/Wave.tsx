type WaveProps = {
  /** CSS color of the shape that is being drawn (the incoming section). */
  fill?: string;
  /** Height of the wave band. */
  className?: string;
  /** Flip vertically so the curve bulges the other way. */
  flip?: boolean;
  variant?: 1 | 2 | 3;
};

const paths: Record<1 | 2 | 3, string> = {
  1: "M0,64 C180,140 360,0 600,36 C840,72 1020,150 1200,96 L1200,160 L0,160 Z",
  2: "M0,110 C160,20 340,150 560,110 C780,70 980,10 1200,58 L1200,160 L0,160 Z",
  3: "M0,40 C220,120 420,120 640,60 C860,0 1020,40 1200,120 L1200,160 L0,160 Z",
};

export function Wave({ fill = "var(--cream)", className = "", flip, variant = 1 }: WaveProps) {
  return (
    <div className={`pointer-events-none w-full ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 1200 160"
        preserveAspectRatio="none"
        className={`block h-[60px] w-full sm:h-[90px] lg:h-[120px] ${flip ? "rotate-180" : ""}`}
      >
        <path d={paths[variant]} fill={fill} />
      </svg>
    </div>
  );
}

/** Small decorative wave line, used as a section accent. */
export function WaveRule({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 16"
      className={`h-4 w-28 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 10 C22 -2, 42 18, 62 8 C82 -2, 102 16, 122 8 C136 2, 148 6, 158 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
