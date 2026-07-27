import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { getAssignedDeliveries, verifyDeliveryOTP } from '../../api/adminAPI';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import Badge from '../../components/ui/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Eye, MapPin, Phone, User, ShoppingCart, Clock, CheckCircle2 } from 'lucide-react';

const AssignedOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [otpModal, setOtpModal] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [tab, setTab] = useState('current');

  const load = async () => {
    if (!user?._id) return;
    setLoading(true);
    try {
      const res = await getAssignedDeliveries(user._id);
      setOrders(res.data.assignedOrders || []);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [user]);

  const handleVerifyOtp = async () => {
    setVerifying(true);
    try {
      await verifyDeliveryOTP({ orderId: otpModal._id, otp });
      toast.success('Delivery verified successfully!');
      setOtpModal(null);
      setOtp('');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'OTP verification failed'); }
    finally { setVerifying(false); }
  };

  const currentOrders = orders.filter((o) =>
    ['PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY'].includes(o.deliveryStatus)
  );
  const pastOrders = orders.filter((o) =>
    ['DELIVERED', 'CANCELLED'].includes(o.deliveryStatus)
  );
  const displayOrders = tab === 'current' ? currentOrders : pastOrders;

  const columns = [
    { key: 'id', header: 'Order ID', accessor: (r) => r._id?.slice(-8) },
    { key: 'customer', header: 'Customer', accessor: (r) => r.userId?.name || '—' },
    { key: 'address', header: 'Address', accessor: (r) => r.location?.address || '—' },
    { key: 'total', header: 'Total', render: (r) => formatCurrency(r.totalPrice) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.deliveryStatus} /> },
    { key: 'date', header: 'Date', accessor: (r) => formatDate(r.createdAt) },
    {
      key: 'action', header: 'Actions', sortable: false,
      render: (r) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => setDetailModal(r)} title="View Details">
            <Eye size={16} />
          </Button>
          {r.deliveryStatus === 'OUT_FOR_DELIVERY' && (
            <Button size="sm" onClick={() => setOtpModal(r)}>Verify OTP</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="My Orders" subtitle="Your delivery assignments" />

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('current')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            tab === 'current'
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-200'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-primary-300 hover:text-primary-600'
          }`}
        >
          <Clock size={16} />
          Current ({currentOrders.length})
        </button>
        <button
          onClick={() => setTab('past')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            tab === 'past'
              ? 'bg-primary-600 text-white shadow-lg shadow-primary-200'
              : 'bg-white text-slate-600 border border-slate-200 hover:border-primary-300 hover:text-primary-600'
          }`}
        >
          <CheckCircle2 size={16} />
          Past ({pastOrders.length})
        </button>
      </div>

      <DataTable columns={columns} data={displayOrders} loading={loading}
        emptyTitle={tab === 'current' ? 'No active deliveries' : 'No past deliveries'} />

      {/* OTP Verification Modal */}
      <Modal isOpen={!!otpModal} onClose={() => { setOtpModal(null); setOtp(''); }} title="Verify Delivery OTP">
        <p className="text-sm text-slate-500 mb-4">Enter the 6-digit OTP provided by the customer.</p>
        <Input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" maxLength={6} />
        <Button onClick={handleVerifyOtp} loading={verifying} fullWidth className="mt-4">Verify Delivery</Button>
      </Modal>

      {/* Order Details Modal */}
      <Modal isOpen={!!detailModal} onClose={() => setDetailModal(null)} title="Order Details" size="lg">
        {detailModal && (
          <div className="space-y-6">
            {/* Order Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400 mb-1">Order ID</p>
                <p className="font-mono font-semibold text-slate-700">{detailModal._id}</p>
              </div>
              <StatusBadge status={detailModal.deliveryStatus} />
            </div>

            {/* Customer Info */}
            <div className="p-4 bg-slate-50 rounded-xl space-y-3">
              <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <User className="text-primary-500" /> Customer Details
              </h4>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-400 text-xs">Name</p>
                  <p className="font-medium">{detailModal.userId?.name || '—'}</p>
                </div>
                <div>
                  <p className="text-slate-400 text-xs">Phone</p>
                  <p className="font-medium flex items-center gap-1">
                    <Phone size={14} className="text-slate-400" />
                    {detailModal.userId?.mobileNo || '—'}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-slate-400 text-xs">Delivery Address</p>
                  <p className="font-medium flex items-center gap-1">
                    <MapPin size={14} className="text-red-400" />
                    {detailModal.location?.address || '—'}
                  </p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-3">
                <ShoppingCart className="text-primary-500" /> Order Items
              </h4>
              <div className="border border-slate-100 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-medium">Product</th>
                      <th className="text-center px-4 py-2.5 font-medium">Qty</th>
                      <th className="text-right px-4 py-2.5 font-medium">Price</th>
                      <th className="text-right px-4 py-2.5 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {detailModal.cartItems?.map((item, i) => (
                      <tr key={i} className="hover:bg-slate-50/50">
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {item.productId?.name || 'Product'}
                        </td>
                        <td className="px-4 py-3 text-center text-slate-600">{item.quantity}</td>
                        <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(item.price)}</td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-800">
                          {formatCurrency(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="p-4 bg-gradient-to-r from-primary-50 to-emerald-50 rounded-xl space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(detailModal.subTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span>{formatCurrency(detailModal.deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-slate-900 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span>{formatCurrency(detailModal.totalPrice)}</span>
              </div>
            </div>

            {/* Payment & Date */}
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-slate-400 text-xs">Payment Status</p>
                <Badge variant={detailModal.paymentStatus === 'COMPLETED' ? 'success' : 'warning'}>
                  {detailModal.paymentStatus}
                </Badge>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Order Date</p>
                <p className="font-medium">{formatDate(detailModal.createdAt)}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AssignedOrders;
