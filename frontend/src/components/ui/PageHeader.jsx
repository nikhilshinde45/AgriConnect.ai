import { motion } from 'framer-motion';

const PageHeader = ({ title, subtitle, action, breadcrumbs }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
  >
    <div>
      {breadcrumbs && <div className="text-xs font-medium text-stone-500 mb-1.5 tracking-wide">{breadcrumbs}</div>}
      <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">{title}</h1>
      {subtitle && <p className="text-stone-500 mt-1.5 text-sm">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </motion.div>
);

export default PageHeader;
