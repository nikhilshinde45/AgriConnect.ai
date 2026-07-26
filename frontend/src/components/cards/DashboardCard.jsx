import Card from '../ui/Card';

const DashboardCard = ({ title, value, icon: Icon, trend, trendValue, color = 'primary', className = '' }) => {
  const colorMap = {
    primary: 'bg-primary-50 text-primary-600',
    success: 'bg-success-50 text-success-600',
    warning: 'bg-warning-50 text-warning-600',
    danger: 'bg-danger-50 text-danger-600',
    info: 'bg-info-50 text-info-600',
  };

  const iconClass = colorMap[color] || colorMap.primary;

  return (
    <Card hover className={`flex flex-col ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-foreground">{value}</h3>
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${iconClass}`}>
            <Icon size={22} />
          </div>
        )}
      </div>
      
      {(trend || trendValue) && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          {trend === 'up' && <span className="text-success-600 font-medium">+{trendValue}</span>}
          {trend === 'down' && <span className="text-danger-600 font-medium">-{trendValue}</span>}
          <span className="text-muted">vs last month</span>
        </div>
      )}
    </Card>
  );
};

export default DashboardCard;
