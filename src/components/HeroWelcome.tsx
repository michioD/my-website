import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';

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
  const muzzle = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const [shots, setShots] = useState(0);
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

  const shootCat = () => {
    const id = shots + 1;
    setShots(id);
    const imageSrc = REAL_CAT_IMAGES[Math.floor(Math.random() * REAL_CAT_IMAGES.length)];
    const { x, y } = muzzle.current!.getBoundingClientRect();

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
      x,
      y,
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
      <button className="scene" onClick={shootCat}>
        <span className="relative block w-full">
          <motion.img
            src="/images/goobers_cutout.png"
            alt=""
            width="2000"
            height="1126"
            draggable={false}
            animate={reduceMotion ? {} : { x: [0, -14, 0], rotate: [0, -2, 0] }}
            transition={{ duration: 0.25, delay: shots ? 0 : 0.4 }}
            key={shots}
          />
          <span ref={muzzle} className="absolute left-[87%] top-[39%]" aria-hidden="true">
            {!reduceMotion && (
              <motion.span
                key={shots}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-5xl"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0], scale: [0.2, 1.5, 2] }}
                transition={{ duration: 0.25, delay: shots ? 0 : 0.4 }}
              >💥</motion.span>
            )}
          </span>
          {!reduceMotion && !shots && (
            <motion.span
              aria-hidden="true"
              className="absolute -translate-x-1/2 whitespace-nowrap font-display text-3xl lg:text-4xl text-amber-300"
              initial={{ opacity: 0 }}
              animate={{ left: ['87%', '55%', '25%'], top: ['39%', '4%', '15%'], scale: [0.2, 1, 1], rotate: [-30, 0, 10], opacity: [0, 1, 0] }}
              transition={{ delay: 0.4, duration: 0.9 }}
            >🚀 Welcome :)</motion.span>
          )}
        </span>
        <span className="bevel contact">Click cannon to shoot cats 🐱</span>
        {cats.length > 0 && <span className="absolute top-2 right-3 text-xs text-amber-200">{cats.length} 🐱 bouncing</span>}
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
