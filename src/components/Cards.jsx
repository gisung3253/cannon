import { useEffect, useState } from "react";

export default function Cards({ opened, shuffleKey, cardRefs }) {
  const [cards, setCards] = useState([]);
  const [shuffling, setShuffling] = useState(false);

  useEffect(() => {
    setShuffling(true);

    setTimeout(() => {
      const base = ["중국", "중국", "일본", "일본"];
      base.sort(() => Math.random() - 0.5);
      setCards(base);
      setShuffling(false);
    }, 500);
  }, [shuffleKey]);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%, -50%)",
        display: "flex",
        gap: 40,
        justifyContent: "center",
        alignItems: "center"
      }}
    >
      {cards.map((v, i) => (
        <div
          key={shuffleKey + i}
          ref={(el) => (cardRefs.current[i] = el)}
          style={{
            width: 120,
            height: 180,
            borderRadius: 16,
            background: "#fff",
            fontSize: 24,
            fontWeight: 700,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            boxShadow: "0 10px 30px rgba(0,0,0,.25)",
            animation: shuffling ? "shuffleIn .5s" : "none",
            transform: opened === i ? "scale(1.1)" : "scale(1)",
            transition: "transform 180ms ease"
          }}
        >
          {opened === i ? v : "?"}
        </div>
      ))}
    </div>
  );
}