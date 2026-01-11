/**
 * Order Processing Service
 * 
 * BUG: Bu serviste deadlock problemi var.
 * Görevi: Lock sıralamasındaki hatayı bulun ve düzeltin.
 */

class Lock {
  constructor(name) {
    this.name = name;
    this.locked = false;
    this.waitQueue = [];
  }
  
  async acquire(timeout = 2000) {
    const startTime = Date.now();
    
    while (this.locked) {
      if (Date.now() - startTime > timeout) {
        throw new Error(`Timeout acquiring lock: ${this.name}`);
      }
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    
    this.locked = true;
    console.log(`[Lock] Acquired: ${this.name}`);
    return true;
  }
  
  release() {
    console.log(`[Lock] Released: ${this.name}`);
    this.locked = false;
  }
}

class OrderProcessingService {
  constructor() {
    this.inventoryLock = new Lock('inventory');
    this.paymentLock = new Lock('payment');
    this.orders = [];
  }
  
  // BUG: Deadlock! processOrder ve refundOrder farklı sırada lock alıyor
  
  // İşlem 1: Sipariş işleme - önce inventory sonra payment lock
  async processOrder(orderId, items) {
    console.log(`\n[Order ${orderId}] Starting order processing...`);
    
    try {
      // Step 1: Inventory lock al
      console.log(`[Order ${orderId}] Waiting for inventory lock...`);
      await this.inventoryLock.acquire();
      
      // Simulate some work
      await this.delay(100);
      
      // Step 2: Payment lock al (inventory hala tutulurken)
      console.log(`[Order ${orderId}] Waiting for payment lock...`);
      await this.paymentLock.acquire();
      
      // Process the order
      await this.delay(50);
      
      const order = { id: orderId, items, status: 'completed', timestamp: Date.now() };
      this.orders.push(order);
      
      console.log(`[Order ${orderId}] Order completed!`);
      return order;
      
    } finally {
      this.paymentLock.release();
      this.inventoryLock.release();
    }
  }
  
  // İşlem 2: İade işlemi - önce payment sonra inventory lock (TERS SIRA!)
  async refundOrder(orderId) {
    console.log(`\n[Refund ${orderId}] Starting refund processing...`);
    
    try {
      // BUG: Payment lock önce alınıyor (processOrder'da inventory önce)
      console.log(`[Refund ${orderId}] Waiting for payment lock...`);
      await this.paymentLock.acquire();
      
      // Simulate some work
      await this.delay(100);
      
      // BUG: Inventory lock sonra alınıyor (processOrder'da payment sonra)
      // Bu DEADLOCK'a neden olur!
      console.log(`[Refund ${orderId}] Waiting for inventory lock...`);
      await this.inventoryLock.acquire();
      
      // Process the refund
      await this.delay(50);
      
      const order = this.orders.find(o => o.id === orderId);
      if (order) order.status = 'refunded';
      
      console.log(`[Refund ${orderId}] Refund completed!`);
      return order;
      
    } finally {
      this.inventoryLock.release();
      this.paymentLock.release();
    }
  }
  
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = OrderProcessingService;
