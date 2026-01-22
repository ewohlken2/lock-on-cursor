import { useState } from "react";
import RotatingCursor from "lock-on-cursor";

export default function App() {
  const [borderColor, setBorderColor] = useState("#9fe8ff");
  const [dotColor, setDotColor] = useState("#bfffe2");
  const [size, setSize] = useState(48);
  const [speed, setSpeed] = useState(0.25);
  const [hideSystemCursor, setHideSystemCursor] = useState(false);

  const cursorColors = { border: borderColor, dot: dotColor };

  return (
    <div className="page">
      <RotatingCursor
        colors={cursorColors}
        sizes={{ base: size }}
        animation={{ rotationSpeed: speed }}
        hideSystemCursor={hideSystemCursor}
      />

      <header className="hero">
        <p className="eyebrow">Lock-on Cursor</p>
        <h1>Rotate, lock, and orbit your UI.</h1>
        <p className="lead">
          Hover the cards or controls to watch the cursor lock on and rotate.
          Tweak the settings to see how the motion responds.
        </p>
        <div className="cta">
          <button className="btn primary" data-cursor>
            Install
          </button>
          <button className="btn ghost" data-cursor>
            View docs
          </button>
        </div>
      </header>

      <section className="controls">
        <div className="panel">
          <div className="control">
            <span className="label">Color</span>
            <div className="row color-row">
              <label className="color-field">
                <span>Border</span>
                <input
                  data-cursor
                  type="color"
                  value={borderColor}
                  onChange={(event) => setBorderColor(event.target.value)}
                />
              </label>
              <label className="color-field">
                <span>Dot</span>
                <input
                  data-cursor
                  type="color"
                  value={dotColor}
                  onChange={(event) => setDotColor(event.target.value)}
                />
              </label>
            </div>
          </div>

          <div className="control">
            <span className="label">Size</span>
            <div className="row">
              <input
                data-cursor
                className="number-input"
                type="number"
                min={24}
                max={120}
                step={1}
                value={size}
                onChange={(event) => setSize(Number(event.target.value))}
              />
              <span className="value">px</span>
            </div>
          </div>

          <div className="control">
            <span className="label">Rotation Speed</span>
            <div className="row">
              <input
                data-cursor
                className="number-input"
                type="number"
                min={-2}
                max={2}
                step={0.05}
                value={speed}
                onChange={(event) => setSpeed(Number(event.target.value))}
              />
              <span className="value">deg/frame</span>
            </div>
          </div>

          <label className="toggle">
            <input
              type="checkbox"
              checked={hideSystemCursor}
              onChange={(event) => setHideSystemCursor(event.target.checked)}
            />
            <span>Hide system cursor</span>
          </label>
        </div>
      </section>

      <section className="grid">
        {[
          "Magnetic buttons",
          "Hover states",
          "Canvas glow",
          "Cursor spring",
          "Snap rotation",
          "Blend modes",
        ].map((title) => (
          <article key={title} className="card" data-cursor>
            <h3>{title}</h3>
            <p>Move your cursor here to see the lock-on frame respond.</p>
          </article>
        ))}
      </section>
    </div>
  );
}
