import { motion } from "framer-motion";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
export const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } };

export default function PageEnter({ children, className = "" }) {
  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      animate="show"
    >
      {children}
    </motion.div>
  );
}
