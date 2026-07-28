import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Receipt, MapPin, Truck, ArrowRight, Download, Package, IndianRupee } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Loader from '../../components/ui/Loader';
import { getOrderReceipt } from '../../api/customerAPI';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const OrderSuccess = () => {
  const { state } = useLocation();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);
  const receiptRef = useRef(null);

  useEffect(() => {
    if (state?.orderId) {
      setLoading(true);
      getOrderReceipt(state.orderId)
        .then((res) => setReceipt(res.data.receipt))
        .catch(() => { })
        .finally(() => setLoading(false));
    }
  }, [state?.orderId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <Loader text="Generating your receipt..." />;

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      {/* Success Animation */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200 }}
        className="text-center mb-8"
      >
        <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 size={48} />
        </div>
        <h1 className="text-2xl font-bold text-foreground">Order Placed Successfully!</h1>
        <p className="text-muted mt-2">Your payment has been confirmed. Here's your receipt.</p>
      </motion.div>

      {/* Receipt Card */}
      {receipt && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          ref={receiptRef}
          id="order-receipt"
        >
          <Card className="bg-surface border-border shadow-lg overflow-hidden">
            {/* Receipt Header */}
            <div className="bg-gradient-to-r from-primary-600 to-emerald-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Receipt size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">AgriConnect</h2>
                    <p className="text-white/80 text-sm">Payment Receipt</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/70">Order ID</p>
                  <p className="font-mono text-sm font-bold">#{receipt.orderId?.slice(-8)}</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Date & Payment Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted font-medium">Date</p>
                  <p className="text-foreground font-semibold">{formatDateTime(receipt.orderDate)}</p>
                </div>
                <div className="text-right">
                  <p className="text-muted font-medium">Payment</p>
                  <p className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-end gap-1">
                    <CheckCircle2 size={14} /> {receipt.paymentMethod || 'Razorpay'}
                  </p>
                </div>
              </div>

              {/* Addresses - Source & Destination */}
              <div className="bg-background/50 rounded-xl border border-border p-4">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center gap-1 pt-1">
                    <div className="w-3 h-3 rounded-full bg-primary-500 border-2 border-primary-200"></div>
                    <div className="w-0.5 h-12 bg-gradient-to-b from-primary-300 to-emerald-300"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-emerald-200"></div>
                  </div>
                  <div className="flex-1 space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-primary-600 uppercase tracking-wider">From (Farmer Hub)</p>
                      <p className="text-sm text-foreground font-medium mt-0.5">{receipt.sourceAddress}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">To (Your Address)</p>
                      <p className="text-sm text-foreground font-medium mt-0.5">{receipt.destinationAddress}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="text-sm">
                <p className="text-muted font-medium mb-1">Customer</p>
                <p className="text-foreground font-semibold">{receipt.customer?.name}</p>
                <p className="text-muted">{receipt.customer?.email} • {receipt.customer?.mobile}</p>
              </div>

              {/* Divider */}
              <div className="border-t border-dashed border-border"></div>

              {/* Items */}
              <div>
                <h3 className="font-bold text-foreground mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                  <Package size={16} className="text-primary-500" /> Items Ordered
                </h3>
                <div className="space-y-3">
                  {receipt.items?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover border border-border"
                          />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-foreground">{item.name}</p>
                          <p className="text-xs text-muted">
                            {item.quantity} × {formatCurrency(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-foreground">{formatCurrency(item.total)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-dashed border-border"></div>

              {/* Price Breakdown */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted font-medium">Subtotal</span>
                  <span className="text-foreground font-semibold">{formatCurrency(receipt.subTotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted font-medium flex items-center gap-1.5">
                    <Truck size={14} className="text-blue-500" /> Delivery Charges
                  </span>
                  <span className="text-foreground font-semibold">
                    {receipt.deliveryFee === 0 ? (
                      <span className="text-emerald-600">FREE</span>
                    ) : (
                      formatCurrency(receipt.deliveryFee)
                    )}
                  </span>
                </div>
                <div className="border-t-2 border-border pt-3 flex justify-between items-center">
                  <span className="font-bold text-lg text-foreground flex items-center gap-2">
                    <IndianRupee size={18} className="text-primary-600" /> Total Paid
                  </span>
                  <span className="text-2xl font-black text-primary-600 tracking-tight">
                    {formatCurrency(receipt.totalPrice)}
                  </span>
                </div>
              </div>

              {/* Razorpay Transaction ID */}
              {receipt.razorpayPaymentId && (
                <div className="bg-background/50 rounded-xl border border-border p-3 text-center">
                  <p className="text-xs text-muted">Transaction ID</p>
                  <p className="font-mono text-sm text-foreground font-semibold">{receipt.razorpayPaymentId}</p>
                </div>
              )}

              {/* Footer */}
              <div className="text-center text-xs text-muted pt-2 border-t border-border">
                <p>Thank you for shopping with AgriConnect!</p>
                <p className="mt-1">Fresh from farm to your doorstep 🌿</p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 justify-center mt-8">
        <Button variant="outline" onClick={handlePrint} className="flex items-center gap-2">
          <Download size={16} /> Print Receipt
        </Button>
        <Link to="/customer/orders">
          <Button variant="outline">View Orders</Button>
        </Link>
        <Link to="/products">
          <Button rightIcon={<ArrowRight size={16} />}>Continue Shopping</Button>
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
