import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Building, CheckCircle, Lock, ShieldAlert } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

interface CheckoutProps {
  open: boolean;
  onClose: () => void;
}

type PaymentMethod = 'cod' | 'jazzcash' | 'easypaisa' | 'paypal';

const Checkout: React.FC<CheckoutProps> = ({ open, onClose }) => {
  const { items, total, clearCart } = useCart();
  const { websiteSettings, formatPrice } = useStore();
  const [step, setStep] = useState<'payment' | 'success'>('payment');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  if (!open) return null;

  const availableMethods = [
    { id: 'cod' as const, label: 'Cash on Delivery', enabled: websiteSettings.paymentMethods.cod, icon: Building },
    { id: 'jazzcash' as const, label: 'JazzCash', enabled: websiteSettings.paymentMethods.jazzcash, icon: CreditCard },
    { id: 'easypaisa' as const, label: 'Easypaisa', enabled: websiteSettings.paymentMethods.easypaisa, icon: CreditCard },
    { id: 'paypal' as const, label: 'PayPal', enabled: websiteSettings.paymentMethods.paypal, icon: CreditCard },
  ].filter(method => method.enabled);

  const selectedMethod = availableMethods.find(method => method.id === paymentMethod) || availableMethods[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');

    if (!selectedMethod) {
      setPaymentError('No payment method is enabled right now. Please contact support.');
      return;
    }

    if (selectedMethod.id !== 'cod') {
      setPaymentError('This payment method needs a secure server-side payment endpoint before it can verify real payments. No fake payment was processed.');
      return;
    }

    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setStep('success');
      clearCart();
    }, 800);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-2xl md:w-full bg-gray-950 border border-orange-500/20 rounded-2xl z-50 overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-800 sticky top-0 bg-gray-950 z-10">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Lock className="w-5 h-5 text-green-400" />
                  Secure Checkout
                </h2>
                <p className="text-gray-500 text-sm mt-1">Payment status is never trusted from the browser.</p>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            {step === 'payment' ? (
              <form onSubmit={handleSubmit}>
                <div className="p-6 border-b border-gray-800">
                  <h3 className="text-white font-semibold mb-4">Order Summary</h3>
                  <div className="space-y-3 max-h-40 overflow-y-auto">
                    {items.map(item => (
                      <div key={`${item.id}-${item.selectedSize}`} className="flex justify-between text-sm">
                        <span className="text-gray-400">
                          {item.name} x {item.quantity} ({item.selectedSize})
                        </span>
                        <span className="text-white font-medium">
                          {formatPrice((item.salePrice || item.price) * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-4 pt-4 border-t border-gray-800">
                    <span className="text-gray-300 font-semibold">Total</span>
                    <span className="text-orange-400 font-bold text-xl">{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="p-6 border-b border-gray-800">
                  <h3 className="text-white font-semibold mb-4">Payment Method</h3>
                  {availableMethods.length === 0 ? (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">
                      No payment methods are enabled by the admin.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {availableMethods.map(method => {
                        const Icon = method.icon;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setPaymentMethod(method.id)}
                            className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                              paymentMethod === method.id
                                ? 'border-orange-500 bg-orange-500/10'
                                : 'border-gray-800 bg-gray-900/50 hover:border-gray-700'
                            }`}
                          >
                            <Icon className={`w-6 h-6 ${paymentMethod === method.id ? 'text-orange-400' : 'text-gray-500'}`} />
                            <span className={`text-sm font-medium ${paymentMethod === method.id ? 'text-orange-400' : 'text-gray-400'}`}>
                              {method.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-4">
                  {selectedMethod?.id === 'cod' ? (
                    <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-800">
                      <h4 className="text-white font-medium mb-2 flex items-center gap-2">
                        <Building className="w-4 h-4 text-orange-400" />
                        Cash on Delivery
                      </h4>
                      <p className="text-gray-400 text-sm">
                        Your order request will be placed for cash payment at delivery. No online payment is processed here.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-yellow-500/10 rounded-xl p-4 border border-yellow-500/20">
                      <h4 className="text-yellow-200 font-medium mb-2 flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4" />
                        Server Verification Required
                      </h4>
                      <p className="text-yellow-100/80 text-sm">
                        {selectedMethod?.label} must be connected to a secure server-side payment route with webhook verification before customers can pay.
                      </p>
                    </div>
                  )}

                  {paymentError && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
                      {paymentError}
                    </div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={processing || availableMethods.length === 0}
                    className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl text-sm tracking-wider uppercase hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    whileHover={{ scale: processing ? 1 : 1.02 }}
                    whileTap={{ scale: processing ? 1 : 0.98 }}
                  >
                    {processing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : selectedMethod?.id === 'cod' ? (
                      <>Place COD Order - {formatPrice(total)}</>
                    ) : (
                      <>Configure Secure Payment Server</>
                    )}
                  </motion.button>
                </div>
              </form>
            ) : (
              <div className="p-8 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <CheckCircle className="w-10 h-10 text-green-400" />
                </motion.div>
                <h2 className="text-2xl font-bold text-white mb-2">COD Order Requested</h2>
                <p className="text-gray-400 mb-6">
                  Your cash-on-delivery order request was created. Online payment was not processed.
                </p>
                <div className="bg-gray-900/50 rounded-xl p-4 mb-6 border border-gray-800">
                  <p className="text-sm text-gray-400">Order Reference</p>
                  <p className="text-white font-mono font-bold text-lg">#EMV-{Date.now().toString().slice(-8)}</p>
                </div>
                <motion.button
                  onClick={onClose}
                  className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl text-sm tracking-wider uppercase hover:from-orange-600 hover:to-red-600 transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Continue Shopping
                </motion.button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Checkout;