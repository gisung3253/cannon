import { useEffect, useState } from "react";

export default function Ball({ ball, onStop, onHit, getCardRects }) {
  const [p, setP] = useState(ball);

  useEffect(() => {
    const id = setInterval(() => {
      setP(prev => {
        const nx = prev.x + prev.vx;
        const ny = prev.y + prev.vy;
        const nvy = prev.vy + 0.5;

        // 카드 충돌 실시간 검사
        const rects = typeof getCardRects === "function" ? getCardRects() : [];
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i];
          if (!r) continue;
          if (nx > r.left && nx < r.right && ny > r.top && ny < r.bottom) {
            clearInterval(id);
            if (typeof onHit === "function") onHit(i, nx, ny);
            return prev;
          }
        }

        // 화면 이탈 시 정지 처리
        if (nx > window.innerWidth || ny > window.innerHeight || nx < 0 || ny < 0) {
          clearInterval(id);
          onStop(nx, ny);
          return prev;
        }

        return { ...prev, x: nx, y: ny, vy: nvy };
      });
    }, 16);

    return () => clearInterval(id);
  }, []);

  return (
    <div style={{
      position: "absolute",
      left: p.x,
      top: p.y,
      width: 14,
      height: 14,
      background: "#111",
      borderRadius: "50%"
    }} />
  );
}