import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLocation, useNavigationType } from "react-router-dom";
import useMobileLayout from "@/hooks/useMobileLayout";

export default function MobileRouteTransition({ children }) {
  const { pathname } = useLocation();
  const navigation = useNavigationType();
  const mobile = useMobileLayout(767);
  const reducedMotion = useReducedMotion();
  if (!mobile || reducedMotion) return children;
  const direction = navigation === "POP" ? -1 : 1;
  return <AnimatePresence initial={false} mode="wait" custom={direction}>
    <motion.div key={pathname} custom={direction}
      variants={{ enter: (d) => ({ x: d * 24, opacity: 0 }), active: { x: 0, opacity: 1 }, exit: (d) => ({ x: -d * 24, opacity: 0 }) }}
      initial="enter" animate="active" exit="exit" transition={{ duration: 0.16, ease: "easeOut" }}>
      {children}
    </motion.div>
  </AnimatePresence>;
}