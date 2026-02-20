'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { ACTIVITY_COLORS } from '@/lib/constants';

const bars = [
  { label: 'Research', left: '0%', width: '35%', color: ACTIVITY_COLORS[0], row: 0 },
  { label: 'Design', left: '20%', width: '40%', color: ACTIVITY_COLORS[4], row: 1 },
  { label: 'Develop', left: '45%', width: '45%', color: ACTIVITY_COLORS[2], row: 2 },
  { label: 'Testing', left: '70%', width: '25%', color: ACTIVITY_COLORS[5], row: 3 },
];

function GanttPreview() {
  return (
    <div className="relative w-full max-w-md rounded-lg border border-border bg-surface p-4 shadow-sm select-none">
      <div className="mb-3 flex gap-6 border-b border-border pb-2 text-[11px] font-medium tracking-wider text-muted-fg uppercase">
        <span>Week 1</span>
        <span>Week 2</span>
        <span>Week 3</span>
        <span>Week 4</span>
      </div>
      <div className="flex flex-col gap-2.5">
        {bars.map((bar, i) => (
          <motion.div
            key={bar.label}
            className="relative h-8 rounded"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.12, duration: 0.5, ease: 'easeOut' }}
          >
            <div
              className="absolute inset-y-0 flex items-center rounded px-3 text-xs font-medium text-white"
              style={{
                left: bar.left,
                width: bar.width,
                backgroundColor: bar.color,
              }}
            >
              {bar.label}
            </div>
          </motion.div>
        ))}
      </div>
      <motion.div
        className="absolute top-4 bottom-4 w-px bg-destructive/60"
        style={{ left: '55%' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
      />
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative flex min-h-[85vh] flex-col items-center justify-center px-6 py-24 lg:flex-row lg:gap-16 lg:px-24">
      <div className="flex max-w-xl flex-col items-start">
        <motion.p
          className="mb-4 text-sm font-medium tracking-widest text-muted-fg uppercase"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          Scheduling, simplified
        </motion.p>
        <motion.h1
          className="text-5xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Plan your time.
          <br />
          Move things
          <br />
          around.
        </motion.h1>
        <motion.p
          className="mt-6 max-w-md text-lg leading-relaxed text-muted-fg"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          A minimal drag&#8209;and&#8209;drop scheduler that gets out of your
          way. Click, drag, done.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Link
            href="/app"
            className="mt-8 inline-flex items-center gap-2 bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-80"
          >
            Start Planning
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>

      <motion.div
        className="mt-12 lg:mt-0"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <GanttPreview />
      </motion.div>
    </section>
  );
}
