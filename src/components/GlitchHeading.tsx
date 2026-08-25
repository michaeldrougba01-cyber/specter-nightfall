export default function GlitchHeading({
  text,
  as: Tag = "h1",
  className = "",
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <Tag data-text={text} className={`glitch text-glow ${className}`}>
      {text}
    </Tag>
  );
}
