import { motion } from 'framer-motion';
import Card from '../ui/Card';
import StatusBadge from '../ui/StatusBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

const StatsCard = ({ title, value, icon: Icon, trend, color = 'primary', index = 0 }) => {
  const colors = {
    primary: 'bg-primary-50 text-primary-600 border-primary-100',
    blue: 'bg-info-50 text-info-600 border-info-100',
    amber: 'bg-warning-50 text-warning-600 border-warning-100',
    emerald: 'bg-success-50 text-success-600 border-success-100',
    red: 'bg-danger-50 text-danger-600 border-danger-100',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
    >
      <Card hover className="relative overflow-hidden group">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted">{title}</p>
            <p className="text-3xl font-bold text-foreground mt-2 tracking-tight group-hover:text-primary-600 transition-colors">{value}</p>
            {trend && <p className="text-xs text-muted mt-1 font-medium">{trend}</p>}
          </div>
          {Icon && (
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110 ${colors[color]}`}>
              <Icon size={20} />
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export const OrderCard = ({ order, actions }) => (
  <Card hover className="space-y-4">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-xs text-muted font-mono tracking-wider">#{order._id?.slice(-8)}</p>
        <p className="font-bold text-foreground mt-1">{formatDate(order.createdAt)}</p>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <StatusBadge status={order.deliveryStatus} />
        <StatusBadge status={order.paymentStatus} />
      </div>
    </div>
    <div className="space-y-2">
      {(order.cartItems || []).slice(0, 3).map((item, i) => (
        <div key={i} className="flex justify-between text-sm">
          <span className="text-muted truncate pr-4">
            {item.quantity}x {item.productId?.name || 'Product'}
          </span>
          <span className="font-medium text-foreground shrink-0">{formatCurrency(item.price * item.quantity)}</span>
        </div>
      ))}
      {(order.cartItems?.length || 0) > 3 && (
        <p className="text-xs text-muted">+{order.cartItems.length - 3} more items</p>
      )}
    </div>
    <div className="flex items-center justify-between pt-4 border-t border-border">
      <span className="font-bold text-primary-600 text-lg">{formatCurrency(order.totalPrice)}</span>
      {actions}
    </div>
  </Card>
);

export default StatsCard;
