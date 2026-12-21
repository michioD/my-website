import React, { useState, useEffect, useRef } from 'react';

interface FullscreenPhysicsCat {
  id: number;
  imageSrc: string;
  x: number; // Viewport clientX (px)
  y: number; // Viewport clientY (px)
  vx: number; // horizontal velocity (px/s)
  vy: number; // vertical velocity (px/s)
  rotation: number; // degrees
  vRot: number; // angular velocity (deg/s)
  size: number; // width/height in px
  bounces: number;
  resting: boolean;
  opacity: number;
  createdAt: number;
}

const REAL_CAT_IMAGES = [
  // '/images/cats/cat1.png',
  // '/images/cats/cat2.png',
  '/images/cats/cat3.png',
  '/images/cats/cat4.png',
  '/images/cats/cat5.png',
  // '/images/cats/cat6.png',
  '/images/cats/cat7.png',
  '/images/cats/mauricio.png',
  '/images/cats/pluton.png',
  '/images/cats/dorian.png',
];

export const HeroWelcome: React.FC = () => {
  const [cats, setCats] = useState<FullscreenPhysicsCat[]>([]);
  const nextId = useRef(0);
  const catsRef = useRef<FullscreenPhysicsCat[]>([]);
  catsRef.current = cats;

  // Continuous physics simulation loop bouncing across the entire viewport/screen
  useEffect(() => {
    let animFrame: number;
    let lastTime = performance.now();

    const updatePhysics = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;

      if (catsRef.current.length > 0) {
        const screenW = window.innerWidth;
        const screenH = window.innerHeight;

        const gravity = 850; // px/s^2 (snappy, energetic bounce gravity)
        const bounceRestitution = 0.75; // energetic bounciness
        const friction = 0.98; // smooth horizontal glide

        const updated = catsRef.current
          .map((cat) => {
            const age = (time - cat.createdAt) / 1000;
            // Fade out after 14 seconds
            const opacity = age > 11 ? Math.max(0, 1 - (age - 11) / 3) : 1;

            if (cat.resting) {
              return { ...cat, opacity };
            }

            let nx = cat.x + cat.vx * dt;
            let ny = cat.y + cat.vy * dt;
            let nvx = cat.vx * friction;
            let nvy = cat.vy + gravity * dt;
            let nRot = cat.rotation + cat.vRot * dt;
            let nvRot = cat.vRot * 0.99;
            let bounces = cat.bounces;
            let resting = false;

            const radius = cat.size / 2;

            // Bottom edge collision (screen floor)
            if (ny + radius >= screenH) {
              ny = screenH - radius;
              nvy = -Math.abs(nvy) * bounceRestitution;
              nvRot = nvRot * 0.85;
              bounces += 1;

              // Settle if barely moving after several bounces
              if (Math.abs(nvy) < 40 && bounces >= 5) {
                nvy = 0;
                nvx = 0;
                nvRot = 0;
                resting = true;
              }
            }

            // Top edge collision (ceiling)
            if (ny - radius <= 0) {
              ny = radius;
              nvy = Math.abs(nvy) * bounceRestitution;
              bounces += 1;
            }

            // Right edge collision
            if (nx + radius >= screenW) {
              nx = screenW - radius;
              nvx = -Math.abs(nvx) * bounceRestitution;
              nvRot = -nvRot * 0.8;
              bounces += 1;
            }

            // Left edge collision
            if (nx - radius <= 0) {
              nx = radius;
              nvx = Math.abs(nvx) * bounceRestitution;
              nvRot = -nvRot * 0.8;
              bounces += 1;
            }

            return {
              ...cat,
              x: nx,
              y: ny,
              vx: nvx,
              vy: nvy,
              rotation: nRot,
              vRot: nvRot,
              bounces,
              resting,
              opacity,
            };
          })
          .filter((cat) => cat.opacity > 0);

        setCats(updated);
      }

      animFrame = requestAnimationFrame(updatePhysics);
    };

    animFrame = requestAnimationFrame(updatePhysics);
    return () => cancelAnimationFrame(animFrame);
  }, []);

  const shootCat = (event: React.MouseEvent<HTMLButtonElement>) => {
    const id = ++nextId.current;
    const imageSrc = REAL_CAT_IMAGES[Math.floor(Math.random() * REAL_CAT_IMAGES.length)];
    const bounds = event.currentTarget.getBoundingClientRect();
    const startX = bounds.left + bounds.width * 0.8;
    const startY = bounds.top + bounds.height * 0.7;

    // Randomized launch power profiles (ranging from soft pop ~300px/s to hypersonic blast ~1800px/s)
    const speed = Math.random() < 0.25
      ? 350 + Math.random() * 250 // Gentle pop
      : Math.random() < 0.75
        ? 700 + Math.random() * 500 // Medium cannon blast
        : 1300 + Math.random() * 600; // Hypersonic rocket launch

    // Highly randomized trajectory angle (-65 deg steep mortar up to -5 deg laser beam)
    const angleDeg = -35 + (Math.random() * 50 - 25);
    const angleRad = angleDeg * (Math.PI / 180);

    const vx = Math.cos(angleRad) * speed;
    const vy = Math.sin(angleRad) * speed;
    const vRot = (Math.random() - 0.5) * (speed * 0.9); // spin proportional to launch speed
    const size = 110 + Math.random() * 65; // increased cat size (110px - 175px)

    const newCat: FullscreenPhysicsCat = {
      id,
      imageSrc,
      x: startX,
      y: startY,
      vx,
      vy,
      rotation: (Math.random() - 0.5) * 60,
      vRot,
      size,
      bounces: 0,
      resting: false,
      opacity: 1,
      createdAt: performance.now(),
    };

    setCats((prev) => [...prev.slice(-25), newCat]);
  };

  return (
    <>
      <button className="scene" onClick={shootCat} title="Launch a bouncing cat" aria-label="Launch a bouncing cat">
        <img src="/images/desktop.webp" alt="" />
      </button>
      {/* Fullscreen Fixed Physics Layer for Bouncing Cats across the whole page */}
      <div className="fixed inset-0 pointer-events-none z-[100] overflow-hidden">
        {cats.map((cat) => (
          <div
            key={cat.id}
            style={{
              position: 'absolute',
              left: `${cat.x}px`,
              top: `${cat.y}px`,
              width: `${cat.size}px`,
              height: `${cat.size}px`,
              transform: `translate(-50%, -50%) rotate(${cat.rotation}deg)`,
              opacity: cat.opacity,
              transition: 'opacity 0.25s ease',
            }}
            className="pointer-events-none select-none drop-shadow-xl"
          >
            <img
              src={cat.imageSrc}
              alt=""
              className="w-full h-full object-contain filter drop-shadow-md"
            />
          </div>
        ))}
      </div>
    </>
  );
};
