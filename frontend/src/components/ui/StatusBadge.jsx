import Badge from './Badge';
import { 
  Clock, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  RefreshCw 
} from 'lucide-react';

const statusConfig = {
  PROCESSING: { label: 'Processing', variant: 'warning', icon: RefreshCw },
  SHIPPED: { label: 'Shipped', variant: 'info', icon: Truck },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', variant: 'primary', icon: Truck },
  DELIVERED: { label: 'Delivered', variant: 'success', icon: CheckCircle2 },
  CANCELLED: { label: 'Cancelled', variant: 'danger', icon: XCircle },
  PENDING: { label: 'Pending', variant: 'warning', icon: Clock },
  COMPLETED: { label: 'Completed', variant: 'success', icon: CheckCircle2 },
  FAILED: { label: 'Failed', variant: 'danger', icon: XCircle },
};

const StatusBadge = ({ status }) => {
  const config = statusConfig[status] || { label: status, variant: 'default', icon: null };
  const Icon = config.icon;
  
  return (
    <Badge variant={config.variant}>
      {Icon && <Icon className="mr-1.5 h-3.5 w-3.5" />}
      {config.label}
    </Badge>
  );
};

export default StatusBadge;
