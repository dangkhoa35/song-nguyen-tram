const NEXT = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['packing', 'cancelled'],
  packing: ['shipping', 'cancelled'],
  shipping: ['completed', 'returned'],
  completed: ['returned'],
  cancelled: [],
  returned: [],
};
const STATUSES = Object.keys(NEXT);
const canTransition = (from, to) => (NEXT[from] || []).includes(to);
// Hủy / hoàn trả thì cộng lại tồn kho
const restocks = (to) => to === 'cancelled' || to === 'returned';

module.exports = { NEXT, STATUSES, canTransition, restocks };
