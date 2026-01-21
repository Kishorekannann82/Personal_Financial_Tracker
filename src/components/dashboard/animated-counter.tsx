'use client';
import { useEffect, useState, useRef } from 'react';

const easeOutExpo = (t: number) => {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
};

export function AnimatedCounter({ value, duration = 1000 }: { value: number, duration?: number }) {
  const [count, setCount] = useState(0);
  const frameRate = 1000 / 60;
  const totalFrames = Math.round(duration / frameRate);
  const animationFrame = useRef<number>();

  useEffect(() => {
    let frame = 0;
    const counter = () => {
      frame++;
      const progress = easeOutExpo(frame / totalFrames);
      setCount(Math.round(value * progress));

      if (frame < totalFrames) {
        animationFrame.current = requestAnimationFrame(counter);
      }
    };
    
    animationFrame.current = requestAnimationFrame(counter);
    
    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [value, totalFrames]);

  return <span>{count.toLocaleString('en-IN')}</span>;
}
