import { motion } from "framer-motion";
import type { Section } from "@/lib/content";

export function AnimatedSection({ section }: { section: Section }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="glass p-6 sm:p-8"
    >
      {section.heading ? (
        <h3 className="text-xl sm:text-2xl font-semibold mb-3 text-white">{section.heading}</h3>
      ) : null}
      {section.paragraphs?.map((p, idx) => (
        <p key={idx} className="text-white/80 leading-relaxed mb-3">
          {p}
        </p>
      ))}
      {section.listItems && section.listItems.length ? (
        <ul className="list-disc pl-6 text-white/80 space-y-1">
          {section.listItems.map((li, i) => (
            <li key={i}>{li}</li>
          ))}
        </ul>
      ) : null}
    </motion.section>
  );
}

