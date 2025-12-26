export default function Explosion({ x, y }) {
  return (
    <div
      style={{
        position: "absolute",
        left: x - 20,
        top: y - 20,
        width: 40,
        height: 40,
        borderRadius: "50%",
        background: "orange",
        animation: "explode .4s forwards"
      }}
    />
  );
}
