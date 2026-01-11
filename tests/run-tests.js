const OrderProcessingService = require('../src/services/OrderProcessingService');

async function runTests() {
  console.log('🧪 Running Deadlock Detection Tests...\n');
  
  let passed = 0;
  let failed = 0;
  
  // Test 1: Sequential operations should work
  console.log('Test 1: Sequential operations');
  {
    const service = new OrderProcessingService();
    
    try {
      await service.processOrder('seq_1', [{ name: 'Item', qty: 1 }]);
      await service.refundOrder('seq_1');
      
      console.log('✅ PASS: Sequential operations completed\n');
      passed++;
    } catch (error) {
      console.log('❌ FAIL: Sequential operations failed');
      console.log(`   Error: ${error.message}\n`);
      failed++;
    }
  }
  
  // Test 2: Concurrent operations should not deadlock
  console.log('Test 2: Concurrent operations (deadlock test)');
  {
    const service = new OrderProcessingService();
    
    // First create an order to refund
    await service.processOrder('concurrent_1', [{ name: 'Item', qty: 1 }]);
    
    try {
      // Run concurrent operations
      const startTime = Date.now();
      
      await Promise.all([
        service.processOrder('concurrent_2', [{ name: 'Item2', qty: 1 }]),
        service.refundOrder('concurrent_1')
      ]);
      
      const duration = Date.now() - startTime;
      
      // Should complete in reasonable time (< 1 second)
      if (duration < 1000) {
        console.log(`✅ PASS: Concurrent operations completed in ${duration}ms\n`);
        passed++;
      } else {
        console.log(`❌ FAIL: Operations too slow (${duration}ms) - possible deadlock\n`);
        failed++;
      }
    } catch (error) {
      if (error.message.includes('Timeout')) {
        console.log('❌ FAIL: Deadlock detected!');
        console.log('   Both operations waiting for locks held by each other\n');
      } else {
        console.log(`❌ FAIL: ${error.message}\n`);
      }
      failed++;
    }
  }
  
  // Test 3: Multiple concurrent operations
  console.log('Test 3: Stress test - multiple concurrent operations');
  {
    const service = new OrderProcessingService();
    
    // Create some orders first
    for (let i = 1; i <= 3; i++) {
      await service.processOrder(`stress_${i}`, [{ name: `Item${i}`, qty: 1 }]);
    }
    
    try {
      // Run multiple concurrent operations
      await Promise.all([
        service.processOrder('stress_4', [{ name: 'Item4', qty: 1 }]),
        service.refundOrder('stress_1'),
        service.processOrder('stress_5', [{ name: 'Item5', qty: 1 }]),
        service.refundOrder('stress_2'),
      ]);
      
      console.log('✅ PASS: Stress test completed without deadlock\n');
      passed++;
    } catch (error) {
      console.log('❌ FAIL: Stress test failed');
      console.log(`   Error: ${error.message}\n`);
      failed++;
    }
  }
  
  console.log(`📊 Results: ${passed}/3 tests passed`);
  
  if (failed > 0) {
    console.log('\n💡 Hint: Deadlock occurs when two operations acquire locks in different order.');
    console.log('   Solution: Always acquire locks in the same order (e.g., inventory then payment)');
    console.log('   Or use a single lock for both resources.');
    process.exit(1);
  } else {
    console.log('\n🎉 All tests passed! Great job fixing the deadlock!');
    process.exit(0);
  }
}

runTests();
