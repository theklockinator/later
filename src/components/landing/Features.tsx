'use client';

import { motion } from 'framer-motion';
import { GripHorizontal, Magnet, Undo2, Download, Layers, Keyboard } from 'lucide-react';

const features = [
  {
    icon: GripHorizontal,
    title: 'Drag & Drop',
    description: 'Move activities anywhere on the timeline with intuitive drag controls.',
  },
  {
    icon: Magnet,
    title: 'Snap to Grid',
    description: 'Activities snap to clean time intervals for precise scheduling.',
  },
  {
    icon: Undo2,
    title: 'Undo & Redo',
    description: 'Full history stack. Never lose your work.',
  },
  {
    icon: Download,
    title: 'Export',
    description: 'Download your schedule as PNG or CSV in one click.',
  },
  {
    icon: Layers,
    title: 'Multiple Projects',
    description: 'Organise work across separate projects and switch instantly.',
  },
  {
    icon: Keyboard,
    title: 'Keyboard First',
    description: 'Shortcuts for every action. Delete, duplicate, undo — all at your fingertips.',
  },
];

export function Features() {
  return (
    <section className="border-t border-border px-6 py-24 lg:px-24">
      <motion.p
        className="mb-12 text-xs font-medium tracking-widest text-muted-fg uppercase"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        Features
      </motion.p>
      <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            className="flex flex-col gap-3"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
          >
            <f.icon size={20} className="text-foreground" strokeWidth={1.5} />
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              {f.title}
            </h3>
            <p className="text-sm leading-relaxed text-muted-fg">
              {f.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
