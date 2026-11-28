const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function assertFigures(order, expectedInvoice, expectedCheckout, expectedRows) {
  const { rows, ...figures } = invoice.computeInvoiceFigures(order);
  const { subtotal, discount, tax, cgst, sgst, total } =
    pricing.computeTotals(order.items, order.coupon);

  assert.deepStrictEqual(figures, expectedInvoice, 'invoice figures');
  assert.deepStrictEqual(
    rows.map(({ hsn, gstPercent, line, lineTax }) => ({ hsn, gstPercent, line, lineTax })),
    expectedRows,
    'invoice line GST'
  );
  assert.deepStrictEqual(
    { subtotal, discount, tax, cgst, sgst, total },
    expectedCheckout,
    'checkout figures'
  );
}

test('#1001 uses the 5% and 12% HSN slabs without saved rates', () => {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      { price: 100, qty: 2, hsn: '1006' },
      { price: 150, qty: 2, hsn: '0405' }
    ]
  };

  assertFigures(
    order,
    { subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546 },
    { subtotal: 500, discount: 0, tax: 46, cgst: 23, sgst: 23, total: 546 },
    [
      { hsn: '1006', gstPercent: 5, line: 200, lineTax: 10 },
      { hsn: '0405', gstPercent: 12, line: 300, lineTax: 36 }
    ]
  );
});

test('#1002 applies SAVE10 before GST and matches the checkout breakdown', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { price: 250, qty: 2, hsn: '1006', gstRate: 5 },
      { price: 500, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  };

  assertFigures(
    order,
    { subtotal: 1000, discount: 100, tax: 76.50, cgst: 38.25, sgst: 38.25, total: 976.50 },
    { subtotal: 1000, discount: 100, tax: 76.50, cgst: 38.25, sgst: 38.25, total: 976.50 },
    [
      { hsn: '1006', gstPercent: 5, line: 500, lineTax: 22.50 },
      { hsn: '0405', gstPercent: 12, line: 500, lineTax: 54 }
    ]
  );
});

test('#1004 applies the SAVE10 cap on a 2240 subtotal', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [{ price: 560, qty: 4, hsn: '1006', gstRate: 5 }]
  };

  assertFigures(
    order,
    { subtotal: 2240, discount: 150, tax: 104.50, cgst: 52.25, sgst: 52.25, total: 2194.50 },
    { subtotal: 2240, discount: 150, tax: 104.50, cgst: 52.25, sgst: 52.25, total: 2194.50 },
    [{ hsn: '1006', gstPercent: 5, line: 2240, lineTax: 104.50 }]
  );
});

test('CURRENT BEHAVIOUR: #1008 matches checkout for 18% items without a coupon', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      { price: 100, qty: 2, hsn: '0902' },
      { price: 150, qty: 1, hsn: '0901', gstRate: 18 }
    ]
  };
  const expected = { subtotal: 350, discount: 0, tax: 63, cgst: 31.50, sgst: 31.50, total: 413 };

  assertFigures(order, expected, expected, [
    { hsn: '0902', gstPercent: 18, line: 200, lineTax: 36 },
    { hsn: '0901', gstPercent: 18, line: 150, lineTax: 27 }
  ]);
});

test('invoice matches checkout for mixed HSN slabs with capped SAVE10', () => {
  const order = {
    coupon: 'SAVE10',
    items: [
      { price: 560, qty: 2, hsn: '1006' },
      { price: 560, qty: 2, hsn: '0405' }
    ]
  };
  const expected = {
    subtotal: 2240, discount: 150, tax: 177.65, cgst: 88.83, sgst: 88.82, total: 2267.65
  };

  assertFigures(order, expected, expected, [
    { hsn: '1006', gstPercent: 5, line: 1120, lineTax: 52.25 },
    { hsn: '0405', gstPercent: 12, line: 1120, lineTax: 125.40 }
  ]);
});
