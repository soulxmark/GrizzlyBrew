import axios from 'axios';

export async function createQashierPayment(order, method) {
  const payload = {
    amount: order.total,
    currency: order.currency,
    reference: order._id.toString(),
    description: `Coffee Order ${order._id}`,
    method // 'terminal' | 'online'
  };

  // Replace with real Qashier API endpoint and headers
  // const resp = await axios.post('https://api.qashier.com/payments', payload, {
  //   headers: { Authorization: `Bearer ${process.env.QASHIER_API_KEY}` }
  // });

  // Dev simulation
  const resp = { data: { paymentId: `pay_${Date.now()}`, status: 'pending', checkoutUrl: method === 'online' ? 'https://qashier.example/checkout/xyz' : null } };
  return resp.data;
}
