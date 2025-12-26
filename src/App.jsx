import { useRef, useState, useCallback } from "react";
import Cannon from "./components/Cannon";
import Ball from "./components/Ball";
import Cards from "./components/Cards";
import Explosion from "./components/Explosion";

export default function App() {
  const cardRefs = useRef([]);
  const [ball, setBall] = useState(null);
  const [opened, setOpened] = useState(null);
  const [explosion, setExplosion] = useState(null);
  const [shuffleKey, setShuffleKey] = useState(0);

  const fire = (data) => {
    if (ball) return;
    setBall(data);
  };

  const getCardRects = useCallback(() => {
    return cardRefs.current
      .map(el => el && el.getBoundingClientRect && el.getBoundingClientRect())
      .filter(Boolean);
  }, []);

  const onHit = (index, x, y) => {
    setOpened(index);
    const el = cardRefs.current[index];
    if (el) {
      el.style.animation = "hitShake .4s";
      setTimeout(() => (el.style.animation = ""), 400);
    }
    setExplosion({ x, y });
    setBall(null);
    setTimeout(() => setExplosion(null), 400);
  };

  const onStop = (x, y) => {
    // 화면 이탈 시 폭발만 표시
    setExplosion({ x, y });
    setBall(null);
    setTimeout(() => setExplosion(null), 400);
  };

  return (
    <>
      <button
        onClick={() => {
          setOpened(null);
          setShuffleKey(k => k + 1);
        }}
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          padding: "10px 16px",
          borderRadius: 12,
          fontWeight: 700,
          border: "none",
          cursor: "pointer"
        }}
      >
        카드 섞기 🔀
      </button>

      <Cannon onFire={fire} disabled={!!ball} />
      {ball && (
        <Ball
          ball={ball}
          onStop={onStop}
          onHit={onHit}
          getCardRects={getCardRects}
        />
      )}
      {explosion && <Explosion {...explosion} />}
      <Cards opened={opened} shuffleKey={shuffleKey} cardRefs={cardRefs} />
    </>
  );
}