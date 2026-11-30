// End-to-end API test suite for QuickCart Blinkit-lookalike application
const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('🚀 Running QuickCart End-to-End Test Suite...\n');
  let passed = 0;
  let total = 0;

  async function test(name, fn) {
    total++;
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name}`);
      console.error(`     Error: ${err.message}`);
    }
  }

  // 1. Health check
  await test('GET /api/health returns 200 and success: true', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.message !== 'API is running') throw new Error('Invalid response body');
  });

  // 2. Products listing
  let sampleProduct = null;
  await test('GET /api/products returns catalogue list with valid product structure', async () => {
    const res = await fetch(`${BASE_URL}/products`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data) || data.data.length === 0) {
      throw new Error('Expected non-empty products array');
    }
    sampleProduct = data.data[0];
    if (!sampleProduct._id || !sampleProduct.name || sampleProduct.price === undefined) {
      throw new Error('Product schema mismatch');
    }
  });

  // 3. Category filtering
  await test('GET /api/products?category=Dairy%20%26%20Eggs filters correctly', async () => {
    const res = await fetch(`${BASE_URL}/products?category=${encodeURIComponent('Dairy & Eggs')}`);
    const data = await res.json();
    if (!data.success || data.data.length === 0) throw new Error('Expected items in Dairy & Eggs');
    const nonDairy = data.data.find(p => p.category.toLowerCase() !== 'dairy & eggs');
    if (nonDairy) throw new Error(`Found unexpected item with category ${nonDairy.category}`);
  });

  // 4. Search query
  await test('GET /api/products?search=mango returns matching items', async () => {
    const res = await fetch(`${BASE_URL}/products?search=mango`);
    const data = await res.json();
    if (!data.success || data.data.length === 0) throw new Error('Expected items for search "mango"');
    if (!data.data.some(p => p.name.toLowerCase().includes('mango'))) throw new Error('No mango product returned');
  });

  // 5. Distinct categories
  await test('GET /api/categories returns array of distinct categories', async () => {
    const res = await fetch(`${BASE_URL}/categories`);
    const data = await res.json();
    if (!data.success || !Array.isArray(data.data) || data.data.length === 0) {
      throw new Error('Categories list failed');
    }
  });

  // 6. Invalid product ID format
  await test('GET /api/products/invalid-id-123 returns 400 Bad Request', async () => {
    const res = await fetch(`${BASE_URL}/products/invalid-id-123`);
    if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
  });

  // 7. Non-existent product ID
  await test('GET /api/products/507f1f77bcf86cd799439011 returns 404 Not Found', async () => {
    const res = await fetch(`${BASE_URL}/products/507f1f77bcf86cd799439011`);
    if (res.status !== 404) throw new Error(`Expected status 404, got ${res.status}`);
  });

  // 8. Order creation with server pricing & stock decrement
  let createdOrderId = null;
  const initialStock = sampleProduct.stock;
  await test('POST /api/orders creates order, decrements stock, returns 201', async () => {
    const orderPayload = {
      customer: {
        name: 'Arjun Verma',
        phone: '9811223344',
        address: '104 Sunrise Apts, Indiranagar, Bengaluru',
        notes: 'Leave at front desk',
      },
      items: [
        { productId: sampleProduct._id, quantity: 1 },
      ],
    };

    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });

    if (res.status !== 201) {
      const err = await res.json();
      throw new Error(`Expected 201, got ${res.status}: ${err.message}`);
    }

    const data = await res.json();
    if (!data.success || !data.data.orderId) throw new Error('Missing orderId in response');
    createdOrderId = data.data.orderId;

    // Check stock was decremented
    const prodRes = await fetch(`${BASE_URL}/products/${sampleProduct._id}`);
    const prodData = await prodRes.json();
    if (prodData.data.stock !== initialStock - 1) {
      throw new Error(`Stock was not decremented. Expected ${initialStock - 1}, found ${prodData.data.stock}`);
    }
  });

  // 9. Rejection of insufficient stock
  await test('POST /api/orders rejects order if quantity exceeds stock (409 Conflict)', async () => {
    const orderPayload = {
      customer: {
        name: 'Test Customer',
        phone: '9999999999',
        address: 'Test Address 123',
      },
      items: [
        { productId: sampleProduct._id, quantity: 99999 }, // way more than stock
      ],
    };

    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });

    if (res.status !== 409) {
      throw new Error(`Expected 409 Conflict, got ${res.status}`);
    }
  });

  // 10. Rejection of invalid customer details
  await test('POST /api/orders rejects missing address with 400 Bad Request', async () => {
    const orderPayload = {
      customer: {
        name: 'Test Customer',
        phone: '9999999999',
        address: '', // empty
      },
      items: [{ productId: sampleProduct._id, quantity: 1 }],
    };

    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });

    if (res.status !== 400) {
      throw new Error(`Expected 400, got ${res.status}`);
    }
  });

  // 11. Fetch order by ID
  await test('GET /api/orders/:id retrieves saved order with snapshots', async () => {
    const res = await fetch(`${BASE_URL}/orders/${createdOrderId}`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.data._id !== createdOrderId) throw new Error('Order lookup mismatch');
    if (data.data.items[0].name !== sampleProduct.name) throw new Error('Item snapshot mismatch');
  });

  // 12. Admin authentication protection
  await test('GET /api/orders rejects unauthenticated access with 401', async () => {
    const res = await fetch(`${BASE_URL}/orders`);
    if (res.status !== 401) throw new Error(`Expected status 401, got ${res.status}`);
  });

  // 13. Admin login
  let adminToken = null;
  await test('POST /api/admin/login generates JWT token for valid credentials', async () => {
    const res = await fetch(`${BASE_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' }),
    });

    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || !data.data.token) throw new Error('Token missing in admin response');
    adminToken = data.data.token;
  });

  // 14. Admin stats with token
  await test('GET /api/admin/stats returns store overview metrics with token', async () => {
    const res = await fetch(`${BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.data.totalProducts === undefined || data.data.totalRevenue === undefined) {
      throw new Error('Stats structure mismatch');
    }
  });

  // 15. Admin update order status
  await test('PATCH /api/orders/:id/status updates status to "Packed"', async () => {
    const res = await fetch(`${BASE_URL}/orders/${createdOrderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'Packed' }),
    });

    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.success || data.data.status !== 'Packed') throw new Error('Order status was not updated');
  });

  console.log(`\n========================================`);
  console.log(`🏁 Test Results: ${passed} / ${total} passed`);
  console.log(`========================================\n`);

  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests();
