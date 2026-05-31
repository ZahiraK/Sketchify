export default function SketchifyWordmark({
  className = "",
  accentClassName = "text-primary",
  as: Component = "span",
  ...props
}) {
  return (
    <Component className={className} {...props}>
      Sketchi
      <span className={accentClassName}>fy</span>
    </Component>
  );
}
