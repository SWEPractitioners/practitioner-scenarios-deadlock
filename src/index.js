const OrderProcessingService = require('./services/OrderProcessingService');

async function main() {
  const service = new OrderProcessingService();
  
  console.log('=== Sequential Operations (works fine) ===');
  await service.processOrder('order_1', [{ name: 'Laptop', qty: 1 }]);
  await service.refundOrder('order_1');
  
  console.log('\n=== Concurrent Operations (may deadlock) ===');
  console.log('Running processOrder and refundOrder simultaneously...\n');
  
  try {
    // Bu concurrent işlem deadlock'a neden olabilir!
    const results = await Promise.all([
      service.processOrder('order_2', [{ name: 'Phone', qty: 1 }]),
      service.refundOrder('order_1')
    ]);
    
    console.log('\nBoth operations completed successfully!');
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.message.includes('Timeout')) {
      console.log('\n⚠️ DEADLOCK DETECTED!');
      console.log('Both operations are waiting for locks held by each other.');
    }
  }
}

main();
