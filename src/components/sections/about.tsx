import { AnimatePresence, motion } from "framer-motion";
import { Section } from "../section";
import { Bunny } from "../bunny";
import profile from "@/data/profile.json";
import now from "@/data/now.json";

type AboutProps = {
  journeyStarted: boolean;
};

// Read from now.json so "what I'm learning" is updated in one place.
const learning = now.items.find((item) => item.label === "Learning");

const labelClass = "mb-2 text-xs font-semibold uppercase tracking-wider text-primary";

export function About({ journeyStarted }: AboutProps) {
  return (
    <Section id="about" eyebrow="About" title={<>The short version</>} description={profile.bio}>
      <div className="grid gap-8 md:grid-cols-[1fr_1.2fr] md:gap-12">
        <div className="glass relative rounded-3xl p-4">
          <img
            src="/about.jpg"
            alt={profile.name}
            loading="lazy"
            className="aspect-square w-full rounded-2xl object-cover brightness-90 transition duration-500 hover:brightness-100"
          />

          <AnimatePresence mode="wait">
            {!journeyStarted && (
              <motion.div
                layoutId="journey-bunny"
                className="absolute -bottom-3 -right-3 opacity-90"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18, transition: { duration: 0.25 } }}
              >
                <Bunny size={72} showTrail />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className={labelClass}>Currently</h3>
            <p className="text-lg text-foreground">{profile.focus}</p>
          </div>

          {learning && (
            <div>
              <h3 className={labelClass}>Learning now</h3>
              <p className="text-foreground">{learning.text}</p>
            </div>
          )}

          <div>
            <h3 className={labelClass}>Focus areas</h3>
            <ul className="flex flex-wrap gap-2">
              {profile.interests.map((interest) => (
                <li key={interest} className="glass rounded-full px-3 py-1 text-sm text-foreground">
                  {interest}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}