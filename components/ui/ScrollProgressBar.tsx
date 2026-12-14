"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2.5px] origin-left z-[80] pointer-events-none"
    >
      <div
        className="w-full h-full"
        style={{
          background:
            "linear-gradient(90deg, #FF5CA8 0%, #FF2E93 45%, #A855F7 85%, #6A5CFF 100%)",
          boxShadow: "0 0 14px rgba(255, 92, 168, 0.7)",
        }}
      />
    </motion.div>
  );
};
