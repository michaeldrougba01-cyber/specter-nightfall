export default function Footer() {
  return (
    <footer className="border-t border-hairline/70 py-10 text-xs text-mute">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p className="tracking-widest">
            SPECTER — PROJECT NIGHTFALL // OPEN-SOURCE INVESTIGATION INTAKE
          </p>
          <p className="text-mute/70">
            Submissions are tips, not verified findings. See{" "}
            <span className="text-violet-glow">Investigation Ethics</span> below.
          </p>
        </div>
        <p className="mt-6 max-w-3xl leading-relaxed text-mute/70">
          No individual is named, accused, or identified as a hacker, criminal, or threat
          actor on this platform on the basis of a hypothesis or unverified lead alone.
          Only findings marked <span className="text-signal">VERIFIED</span> by the
          investigation team are presented as established fact. Everything else carries
          its confidence level and verification status plainly.
        </p>
      </div>
    </footer>
  );
}
