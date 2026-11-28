var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function figuresFor(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

test('invoice matches checkout for mixed GST and capped SAVE10', function () {
  var figures = figuresFor({
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 640, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 480, qty: 2, hsn: '0405' }
    ]
  });
  var printed = figures.invoice;
  var billed = figures.checkout;

  assert.equal(printed.subtotal, billed.subtotal);
  assert.equal(printed.discount, 150);
  assert.equal(printed.discount, billed.discount);
  assert.deepEqual(printed.rows.map(function (row) {
    return [row.gstPercent, row.lineTax];
  }), [[5, 59.71], [12, 107.49]]);
  assert.equal(printed.tax, billed.tax);
  assert.equal(printed.cgst, billed.cgst);
  assert.equal(printed.sgst, billed.sgst);
  assert.equal(printed.total, 2257.2);
  assert.equal(printed.total, billed.total);
});

test('#1001 invoice uses the 5% and 12% HSN slabs', function () {
  var figures = figuresFor({
    id: 1001,
    coupon: '',
    // Saved checkout lines carry HSN but omit gstRate.
    items: [
      { name: 'Rice', price: 640, qty: 1, hsn: '1006' },
      { name: 'Ghee', price: 300, qty: 1, hsn: '0405' }
    ]
  });

  assert.deepEqual(figures.invoice, {
    subtotal: 940, discount: 0, tax: 68, cgst: 34, sgst: 34, total: 1008,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 32 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 300, gstPercent: 12, line: 300, lineTax: 36 }
    ]
  });
  assert.deepEqual(figures.checkout.lines.map(function (line) { return line.gstPercent; }), [5, 12]);
  assert.equal(figures.checkout.tax, 68);
  assert.equal(figures.checkout.total, 1008);
});

test('#1002 invoice applies SAVE10 before GST', function () {
  var figures = figuresFor({
    id: 1002,
    coupon: 'SAVE10',
    // An explicit rate isolates the coupon calculation from HSN fallback.
    items: [{ name: 'Ghee', price: 300, qty: 2, hsn: '0405', gstRate: 12 }]
  });

  assert.deepEqual(figures.invoice, {
    subtotal: 600, discount: 60, tax: 64.8, cgst: 32.4, sgst: 32.4, total: 604.8,
    rows: [
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 2, price: 300, gstPercent: 12, line: 600, lineTax: 64.8 }
    ]
  });
  assert.equal(figures.checkout.discount, 60);
  assert.equal(figures.checkout.tax, 64.8);
  assert.equal(figures.checkout.total, 604.8);
});

test('#1004 invoice applies the SAVE10 cap on 2240', function () {
  var figures = figuresFor({
    id: 1004,
    coupon: 'SAVE10',
    items: [{ name: 'Tea', price: 560, qty: 4, hsn: '0902' }]
  });

  assert.deepEqual(figures.invoice, {
    subtotal: 2240, discount: 150, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2,
    rows: [
      { name: 'Tea', sku: '-', hsn: '0902', qty: 4, price: 560, gstPercent: 18, line: 2240, lineTax: 376.2 }
    ]
  });
  assert.equal(figures.checkout.subtotal, 2240);
  assert.equal(figures.checkout.discount, 150);
  assert.equal(figures.checkout.tax, 376.2);
  assert.equal(figures.checkout.total, 2466.2);
});

test('CURRENT BEHAVIOUR: #1008 invoice matches checkout for 18% lines without a coupon', function () {
  var figures = figuresFor({
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', price: 250, qty: 2, hsn: '0902' },
      { name: 'Coffee', price: 180, qty: 1, hsn: '0901' }
    ]
  });

  assert.deepEqual(figures.invoice, {
    subtotal: 680, discount: 0, tax: 122.4, cgst: 61.2, sgst: 61.2, total: 802.4,
    rows: [
      { name: 'Tea', sku: '-', hsn: '0902', qty: 2, price: 250, gstPercent: 18, line: 500, lineTax: 90 },
      { name: 'Coffee', sku: '-', hsn: '0901', qty: 1, price: 180, gstPercent: 18, line: 180, lineTax: 32.4 }
    ]
  });
  assert.equal(figures.checkout.subtotal, figures.invoice.subtotal);
  assert.equal(figures.checkout.discount, figures.invoice.discount);
  assert.equal(figures.checkout.tax, figures.invoice.tax);
  assert.equal(figures.checkout.cgst, figures.invoice.cgst);
  assert.equal(figures.checkout.sgst, figures.invoice.sgst);
  assert.equal(figures.checkout.total, figures.invoice.total);
});
