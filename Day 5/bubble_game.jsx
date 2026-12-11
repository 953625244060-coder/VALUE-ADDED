import React, { useState, useEffect } from "react";
import "./styles.css";

const BOARD_W = 400;
const BOARD_H = 550;

const START_SIZE = 140;     // first bubble size
const SPLIT_FACTOR = 0.75;  // split aanapo size evlo irukkum
const MIN_SIZE = 18;        // idhukku keezha pona pop aagum

let nextId = 1;

const rand = (min, max) => Math.random() * (max - min) + min;
const randSpeed = () => (Math.random() < 0.5 ? -1 : 1) * rand(1, 2.5);
const randomColor = () => `hsl(${Math.floor(rand(0, 360))}, 80%, 60%)`;

const createBubble = (x, y, size, vx, vy, color) => ({
  id: nextId++,
  x,
  y,
  size,
  vx: vx ?? randSpeed(),
  vy: vy ?? randSpeed(),
  color: color || randomColor(),
  popping: false,
});

export default function App() {
  const [bubbles, setBubbles] = useState([
    createBubble(BOARD_W / 2, BOARD_H / 2, START_SIZE),
  ]);
  const [score, setScore] = useState(0);

  // Animation loop
  useEffect(() => {
    let frame;

    const tick = () => {
      setBubbles((prev) =>
        prev.map((b) => {
          if (b.popping) return b;

          let { x, y, vx, vy } = b;
          const r = b.size / 2;

          x += vx;
          y += vy;

          // wall bounce
          if (x - r < 0) {
            x = r;
            vx = Math.abs(vx);
          }
          if (x + r > BOARD_W) {
            x = BOARD_W - r;
            vx = -Math.abs(vx);
          }
          if (y - r < 0) {
            y = r;
            vy = Math.abs(vy);
          }
          if (y + r > BOARD_H) {
            y = BOARD_H - r;
            vy = -Math.abs(vy);
          }

          return { ...b, x, y, vx, vy };
        })
      );

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleTouch = (bubble) => {
    if (bubble.popping) return;

    // chinna bubble -> pop
    if (bubble.size * SPLIT_FACTOR < MIN_SIZE) {
      setBubbles((prev) =>
        prev.map((b) => (b.id === bubble.id ? { ...b, popping: true } : b))
      );
      setTimeout(() => {
        setBubbles((prev) => prev.filter((b) => b.id !== bubble.id));
      }, 250);
      setScore((s) => s + 10);
      return;
    }

    // bubble -> 2 ah split
    const newSize = bubble.size * SPLIT_FACTOR;

    const left = createBubble(
      bubble.x - newSize / 2,
      bubble.y,
      newSize,
      -rand(1, 2.5),
      rand(-2, 2),
      bubble.color
    );
    const right = createBubble(
      bubble.x + newSize / 2,
      bubble.y,
      newSize,
      rand(1, 2.5),
      rand(-2, 2),
      bubble.color
    );

    setBubbles((prev) => [...prev.filter((b) => b.id !== bubble.id), left, right]);
    setScore((s) => s + 5);
  };

  const reset = () => {
    setBubbles([createBubble(BOARD_W / 2, BOARD_H / 2, START_SIZE)]);
    setScore(0);
  };

  return (
    <div className="game">
      <h2>Bubble Splitter 🫧</h2>
      <p>
        Score: {score} | Bubbles: {bubbles.length}
      </p>
      <button onClick={reset}>Reset</button>

      <div className="board" style={{ width: BOARD_W, height: BOARD_H }}>
        {bubbles.map((b) => (
          <div
            key={b.id}
            className="bubble-wrap"
            style={{
              width: b.size,
              height: b.size,
              transform: `translate(${b.x - b.size / 2}px, ${b.y - b.size / 2}px)`,
            }}
          >
            <div
              className={`bubble ${b.popping ? "popping" : ""}`}
              onPointerDown={() => handleTouch(b)}
              style={{ background: b.color }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}