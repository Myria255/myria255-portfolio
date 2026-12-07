import { type ReactNode, useRef } from "react";
import {
  motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform
} from "motion/react";

export const ease = [0.22, 1, 0.36, 1] as const;

/** GPU-only fade + lift reveal triggered once when the element enters the viewport. */
export function Reveal({
  children, delay = 0, className = "", y = 26, as = "div"
}: { children: ReactNode; delay?: number; className?: string; y?: number; as?: "div" | "li" | "article" }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.72, delay, ease }}
    >
      {children}
    </Tag>
  );
}

/** Animated architectural hairline divider with a central node. */
export function SectionDivider() {
  const reduce = useReducedMotion();
  return (
    <div className="section-divider" aria-hidden="true">
      <motion.span
        className="divider-line"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.9, ease }}
      />
      <motion.span
        className="divider-node"
        initial={reduce ? false : { scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.45, delay: 0.3, ease }}
      />
      <motion.span
        className="divider-line divider-line-right"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: 0.9, ease }}
      />
    </div>
  );
}

/** Section heading: kicker with animated rule + title revealed word by word (re-animates cleanly on FR/EN switch). */
export function SectionHeading({
  kicker, title, lead, light = false, id
}: { kicker: string; title: string; lead?: string; light?: boolean; id?: string }) {
  const reduce = useReducedMotion();
  const words = title.split(" ");
  return (
    <div className={`section-heading${light ? " is-light" : ""}`}>
      <Reveal y={12}>
        <p className="kicker">
          <motion.span
            className="kicker-rule"
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85, ease }}
          />
          {kicker}
        </p>
      </Reveal>
      <motion.h2
        key={title}
        className="section-title"
        id={id}
        initial={reduce ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ staggerChildren: 0.045, delayChildren: 0.04 }}
      >
        {words.map((word, i) => (
          <span className="word-mask" key={`${word}-${i}`}>
            <motion.span
              variants={{ hidden: { y: "105%" }, show: { y: 0 } }}
              transition={{ duration: 0.72, ease }}
            >
              {word}
            </motion.span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </motion.h2>
      {lead && <Reveal delay={0.14} y={16}><p className="section-lead">{lead}</p></Reveal>}
    </div>
  );
}

/** Pointer-driven 3D tilt with a soft spotlight that follows the cursor (desktop mouse only). */
export function TiltCard({ children, className = "", max = 5 }: { children: ReactNode; className?: string; max?: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 180, damping: 20, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const lx = useTransform(px, v => `${v * 100}%`);
  const ly = useTransform(py, v => `${v * 100}%`);
  const glow = useMotionTemplate`radial-gradient(420px circle at ${lx} ${ly}, rgba(240,179,186,.26), transparent 60%)`;

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => { px.set(0.5); py.set(0.5); };

  return (
    <motion.div
      ref={ref}
      className={`tilt ${className}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1100 }}
    >
      {!reduce && <motion.span className="tilt-glow" style={{ background: glow }} aria-hidden="true" />}
      {children}
    </motion.div>
  );
}

/** Button/link with a subtle magnetic pull and press feedback. */
export function MagneticLink({
  children, className = "", href, target, rel, ariaLabel, onClick
}: {
  children: ReactNode;
  className?: string;
  href: string;
  target?: string;
  rel?: string;
  ariaLabel?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}) {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 260, damping: 18 });
  const y = useSpring(0, { stiffness: 260, damping: 18 });
  const onMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.16);
    y.set((e.clientY - r.top - r.height / 2) * 0.24);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.a
      href={href}
      target={target}
      rel={rel}
      aria-label={ariaLabel}
      onClick={onClick}
      className={className}
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      whileTap={reduce ? undefined : { scale: 0.96 }}
    >
      {children}
    </motion.a>
  );
}
