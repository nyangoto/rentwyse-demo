/* RentWyse click-through demo — mock integration adapters.
 * These adapters mark the boundary where real provider integrations would sit.
 * Every method can resolve a pending/success state or reject with a typed error:
 *   validation_error (not retryable), provider_error (not retryable), retryable_error (retryable).
 * Pass { outcome: 'pending' | 'success' | 'validation_error' | 'provider_error' | 'retryable_error' }
 * in the final argument to exercise each path from the console or UI.
 */
(function () {
  'use strict';
  function delay(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  function num() { return String(Math.floor(100000 + Math.random() * 899999)); }
  function adapterError(code, message) {
    const e = new Error(message);
    e.code = code;
    e.retryable = code === 'retryable_error';
    return e;
  }
  function settle(outcome, pendingValue, successValue, ms) {
    return delay(ms === undefined ? 900 : ms).then(function () {
      if (outcome === 'pending') return Object.assign({ ok: true, status: 'pending' }, pendingValue);
      if (outcome === 'success') return Object.assign({ ok: true, status: 'success' }, successValue);
      if (outcome === 'validation_error') throw adapterError('validation_error', 'Some fields did not pass validation. Please check and try again.');
      if (outcome === 'provider_error') throw adapterError('provider_error', 'The provider rejected the request. This is not automatically retryable.');
      if (outcome === 'retryable_error') throw adapterError('retryable_error', 'The provider timed out. You can safely retry.');
      return Object.assign({ ok: true, status: 'success' }, successValue);
    });
  }

  const SAMPLE_STATEMENT = {
    fileName: 'synthetic-bank-statement-feb-mar-2026.csv',
    account: 'Mwangaza Property Services — Collections Account (synthetic)',
    period: '26 Feb 2026 – 1 Mar 2026',
    columns: ['Transaction Date', 'Reference', 'Narrative', 'Money Out', 'Money In', 'Running Balance'],
    rows: [
      { row: 2, date: '2026-02-28', ref: 'EQT-4471902', narrative: 'HILLSIDE DESIGNS LTD RENT MARCH', debit: '', credit: '59000.00', balance: '1284500.00', valid: true, targetInvoiceId: 'INV-2026-0315' },
      { row: 3, date: '2026-02-28', ref: 'MPE-7QK4R1', narrative: 'MPESA PAYBILL SETTLEMENT', debit: '', credit: '62500.00', balance: '1342500.00', valid: false, duplicate: true, duplicateOf: 'MPE-7QK4R1', error: 'Duplicate of M-Pesa receipt MPE-7QK4R1 (RCT-88501), already matched' },
      { row: 4, date: '2026-03-01', ref: 'EQT-4471904', narrative: 'CASH DEPOSIT', debit: '', credit: '12,5OO.OO', balance: '', valid: false, malformed: true, error: 'Malformed credit amount "12,5OO.OO" — contains letters O instead of zeros. Row quarantined.' },
      { row: 5, date: '2026-03-01', ref: 'EQT-4471905', narrative: 'GRACE MUTUA RENT A101', debit: '', credit: '46000.00', balance: '1390500.00', valid: true, targetInvoiceId: 'INV-2026-0302' }
    ],
    summary: { totalRows: 4, validRows: 2, duplicates: 1, malformed: 1 }
  };

  const mockMpesa = {
    prompt: function (req, opts) {
      opts = opts || {};
      const phone = String((req && req.phone) || '').replace(/\s+/g, '');
      const amount = Number(req && req.amount);
      if (!/^(07|01)\d{8}$/.test(phone)) return Promise.reject(adapterError('validation_error', 'Enter a valid Safaricom number, for example 0712 345 678.'));
      if (!(amount > 0)) return Promise.reject(adapterError('validation_error', 'Enter an amount greater than zero.'));
      const pendingValue = { transactionId: 'STK-' + num(), phone: req.phone, amount: amount, invoiceId: req.invoiceId, message: 'STK push pending customer PIN entry (simulated)' };
      const successValue = Object.assign({}, pendingValue, { status: 'success', message: 'Prompt acknowledged (simulated)' });
      return settle(opts.outcome || 'pending', pendingValue, successValue, opts.delay === undefined ? 950 : opts.delay).then(function (res) {
        return Object.assign({ simulated: true, boundary: 'M-Pesa Daraja STK Push (simulated)' }, res);
      });
    },
    confirm: function (req, opts) {
      opts = opts || {};
      const id = req && req.transactionId;
      if (!id) return Promise.reject(adapterError('validation_error', 'No M-Pesa prompt is active for this payment.'));
      const successValue = { transactionId: id, mpesaReceipt: 'SIM' + num(), message: 'Payment confirmed (simulated)' };
      return settle(opts.outcome || 'success', { transactionId: id }, successValue, opts.delay === undefined ? 1100 : opts.delay).then(function (res) {
        return Object.assign({ simulated: true, boundary: 'M-Pesa Daraja STK Callback (simulated)' }, res);
      });
    }
  };

  const mockBank = {
    importStatement: function (file, opts) {
      opts = opts || {};
      const name = (file && file.name) || SAMPLE_STATEMENT.fileName;
      const extOk = /\.(csv|pdf|txt)$/i.test(name);
      if ((file && file.name && !extOk) || opts.outcome === 'validation_error') {
        return delay(opts.delay === undefined ? 800 : opts.delay).then(function () {
          throw adapterError('validation_error', 'Unsupported statement format. Use a CSV or PDF bank statement (synthetic file).');
        });
      }
      const payload = JSON.parse(JSON.stringify(SAMPLE_STATEMENT));
      payload.fileName = name;
      const optsOutcome = opts.outcome || 'success';
      return settle(optsOutcome, { fileName: name, message: 'Statement received — validating rows' }, { statement: payload, message: 'Statement validated' }, opts.delay === undefined ? 1250 : opts.delay).then(function (res) {
        if (res.status === 'pending') return res;
        return Object.assign({ simulated: true, boundary: 'Bank statement parser (simulated) — file stays on this device' }, res);
      });
    }
  };

  const mockZohoBooks = {
    sync: function (req, opts) {
      opts = opts || {};
      const records = (req && req.records) || [];
      if (!records.length) return Promise.reject(adapterError('validation_error', 'There are no records ready to sync.'));
      const successValue = { records: records.length, syncedAt: new Date().toISOString(), reference: 'ZOHO-DEMO-' + num(), message: records.length + ' records synced to Demo Books' };
      return settle(opts.outcome || 'success', { records: records.length, message: 'Sync in progress' }, successValue, opts.delay === undefined ? 1400 : opts.delay).then(function (res) {
        return Object.assign({ simulated: true, boundary: 'Zoho Books Journals / Invoices API (simulated)' }, res);
      });
    },
    retry: function (req, opts) {
      opts = opts || {};
      const successValue = { recordId: req && req.recordId, reference: 'ZOHO-DEMO-' + num(), message: 'Record synced on retry' };
      return settle(opts.outcome || 'success', { recordId: req && req.recordId, message: 'Retrying failed record' }, successValue, opts.delay === undefined ? 1000 : opts.delay).then(function (res) {
        return Object.assign({ simulated: true, boundary: 'Zoho Books retry queue (simulated)' }, res);
      });
    }
  };

  const mockEtims = {
    submit: function (req, opts) {
      opts = opts || {};
      const invoice = (req && req.invoice) || {};
      if (!invoice.invoiceId) return Promise.reject(adapterError('validation_error', 'An invoice is required before an eTIMS record can be queued.'));
      const successValue = { invoiceId: invoice.invoiceId, reference: 'DEMO-ETIMS-' + num(), message: 'Accepted by simulated eTIMS (no KRA connection)' };
      return settle(opts.outcome || 'success', { invoiceId: invoice.invoiceId, message: 'Submitted — awaiting simulated response' }, successValue, opts.delay === undefined ? 1100 : opts.delay).then(function (res) {
        return Object.assign({ simulated: true, boundary: 'KRA eTIMS OSCU / API (simulated — not connected)' }, res);
      });
    }
  };

  const mockSensors = {
    read: function (req, opts) {
      opts = opts || {};
      const sensor = document && window.RW && RW.store ? RW.store.state.sensors.find(function (s) { return s.id === req.sensorId; }) : null;
      if (!sensor) return Promise.reject(adapterError('validation_error', 'Sensor not found for this property.'));
      const jitter = (RW.store.state.seq % 5) - 2;
      const value = sensor.type === 'noise' ? Math.max(40, sensor.value + jitter * 2) : sensor.type === 'air' ? Math.max(20, sensor.value + jitter * 3) : Math.max(0, sensor.value + jitter);
      const reading = { sensorId: sensor.id, propertyId: req.propertyId, value: value, unit: sensor.unit, status: value > sensor.threshold ? 'alert' : 'normal', readAt: RW.store.nowIso() };
      return settle(opts.outcome || 'success', { reading: null, message: 'Polling sensor' }, { reading: reading, message: 'Reading received (synthetic sensor)' }, opts.delay === undefined ? 800 : opts.delay).then(function (res) {
        return Object.assign({ simulated: true, boundary: 'IoT sensor gateway (simulated)' }, res);
      });
    }
  };

  window.RW = window.RW || {};
  RW.mockMpesa = mockMpesa; RW.mockBank = mockBank; RW.mockZohoBooks = mockZohoBooks; RW.mockEtims = mockEtims; RW.mockSensors = mockSensors;
  RW.SAMPLE_STATEMENT = SAMPLE_STATEMENT;
  window.mockMpesa = mockMpesa; window.mockBank = mockBank; window.mockZohoBooks = mockZohoBooks; window.mockEtims = mockEtims; window.mockSensors = mockSensors;
})();
