import { useEffect, useRef, useState } from "react";
import cannonUrl from "./cannon.svg";

const MAX_PULL = 220;
const SIZE = 120; // 캐논 크기 축소

// 기본값(비율). 160px 기준의 기존 픽셀값(140,68 / 58,88)을 0~1로 변환
const DEFAULT_MUZZLE_N = { x: 140 / 160, y: 68 / 160 }; // 포구
const DEFAULT_ANCHOR_N = { x: 58 / 160,  y: 88 / 160 }; // 뒤쪽 앵커

// 화면 배치
const CANNON_LEFT = 36;
const CANNON_TOP_OFFSET = SIZE / 2;

// 저장/로드: 비율값을 저장. 이전 픽셀값이 저장돼 있으면 자동 변환
const loadNorm = (key, def) => {
  try {
    const v = localStorage.getItem(key);
    if (!v) return def;
    const parsed = JSON.parse(v);
    // 마이그레이션: x>1 또는 y>1이면 픽셀값으로 판단해 SIZE로 나눔
    const x = parsed.x > 1 ? parsed.x / SIZE : parsed.x;
    const y = parsed.y > 1 ? parsed.y / SIZE : parsed.y;
    return { x, y };
  } catch {
    return def;
  }
};
const saveNorm = (key, v) => {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
};

export default function Cannon({ onFire, disabled }) {
  const [drag, setDrag] = useState(null);
  const [muzzleN, setMuzzleN] = useState(loadNorm("cannon_muzzle", DEFAULT_MUZZLE_N));
  const [anchorN, setAnchorN] = useState(loadNorm("cannon_anchor", DEFAULT_ANCHOR_N));
  const [debug, setDebug] = useState(false);
  const anchorRef = useRef({ x: 0, y: 0 });

  const containerLeft = CANNON_LEFT;
  const containerTop = window.innerHeight / 2 - CANNON_TOP_OFFSET;

  // 비율 → 로컬 좌표
  const muzzleLocal = { x: muzzleN.x * SIZE, y: muzzleN.y * SIZE };
  const anchorLocal = { x: anchorN.x * SIZE, y: anchorN.y * SIZE };

  // 로컬 → 화면 절대 좌표
  const muzzleAbs = {
    x: containerLeft + muzzleLocal.x,
    y: containerTop + muzzleLocal.y
  };
  const anchorAbs = {
    x: containerLeft + anchorLocal.x,
    y: containerTop + anchorLocal.y
  };

  useEffect(() => {
    if (!drag) return;

    const move = (e) => {
      // 뒤쪽 앵커 기준 줄 벡터
      let dx = e.clientX - anchorRef.current.x;
      let dy = e.clientY - anchorRef.current.y;
      const d = Math.hypot(dx, dy);
      if (d > MAX_PULL) {
        dx = (dx / d) * MAX_PULL;
        dy = (dy / d) * MAX_PULL;
      }
      setDrag({ dx, dy });
    };

    const release = () => {
      const power = Math.hypot(drag.dx, drag.dy);
      setDrag(null);
      if (power < 10) return;

      // 공은 포구에서 발사(줄 방향의 반대)
      onFire({
        x: muzzleAbs.x,
        y: muzzleAbs.y,
        vx: -drag.dx * 0.25,
        vy: -drag.dy * 0.25
      });
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
    };
  }, [drag, onFire, muzzleAbs.x, muzzleAbs.y]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() === "d") setDebug(s => !s);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ropeAngleDeg = drag ? (Math.atan2(drag.dy, drag.dx) * 180) / Math.PI : 0;
  const ropeLen = drag ? Math.hypot(drag.dx, drag.dy) : 0;

  return (
    <div
      onPointerDown={(e) => {
        const lx = e.clientX - containerLeft;
        const ly = e.clientY - containerTop;

        // 보정 모드: Alt+클릭 → 앵커(비율) 설정, Ctrl+클릭 → 포구(비율) 설정
        if (e.altKey) {
          const next = { x: +(lx / SIZE).toFixed(4), y: +(ly / SIZE).toFixed(4) };
          setAnchorN(next); saveNorm("cannon_anchor", next);
          return;
        }
        if (e.ctrlKey) {
          const next = { x: +(lx / SIZE).toFixed(4), y: +(ly / SIZE).toFixed(4) };
          setMuzzleN(next); saveNorm("cannon_muzzle", next);
          return;
        }

        if (disabled) return;
        // 드래그 시작: 앵커 절대 좌표 기준
        anchorRef.current = { ...anchorAbs };
        setDrag({ dx: 0, dy: 0 });
      }}
      style={{
        position: "absolute",
        left: containerLeft,
        top: containerTop,
        width: SIZE,
        height: SIZE,
        touchAction: "none",
        userSelect: "none",
        cursor: drag ? "grabbing" : "grab",
        overflow: "visible" 
      }}
      title="Alt+클릭: 앵커 설정, Ctrl+클릭: 포구 설정, D: 디버그 표시"
    >
      <svg width={SIZE} height={SIZE} style={{ overflow: "visible" }}>   // ⭐ 추가
        {/* 줄(뒤쪽 앵커 기준, 회전만 적용) */}
        {drag && (
          <rect
            x={anchorLocal.x}
            y={anchorLocal.y - 2}
            width={ropeLen}
            height="4"
            rx="2"
            fill="#222"
            transform={`rotate(${ropeAngleDeg}, ${anchorLocal.x}, ${anchorLocal.y})`}
            style={{ transition: "width 180ms ease, transform 180ms ease" }}
          />
        )}

        {/* 대포 SVG: 고정 */}
        <image href={cannonUrl} x="0" y="0" width={SIZE} height={SIZE} />

        {/* 디버그 오버레이: D 키로 토글 */}
        {debug && (
          <>
            <circle cx={muzzleLocal.x} cy={muzzleLocal.y} r="4" fill="red" />
            <text x={muzzleLocal.x + 6} y={muzzleLocal.y - 6} fontSize="10" fill="red">muzzle</text>
            <circle cx={anchorLocal.x} cy={anchorLocal.y} r="4" fill="blue" />
            <text x={anchorLocal.x + 6} y={anchorLocal.y - 6} fontSize="10" fill="blue">anchor</text>
          </>
        )}
      </svg>
    </div>
  );
}