import { NextResponse } from 'next/server'
import { createOrder } from '@/lib/teemdrop'
import { logWebhook } from '@/lib/logger'

export async function POST() {
  try {
    // Sample test order
    const testOrder = {
      id: `TEST-${Date.now()}`,
      customer: {
        name: 'Test Customer',
        email: 'test@example.com',
        phone: '+1234567890',
        address: {
          line1: '123 Test Street',
          line2: 'Apt 4B',
          city: 'Test City',
          state: 'TC',
          postal_code: '12345',
          country: 'US',
        }
      },
      items: [
        {
          product_id: 'test-product-001',
          sku: 'TST-001',
          name: 'Test T-Shirt',
          quantity: 1,
          variant: 'Large / Black',
          price: '29.99',
        }
      ],
      total: '29.99',
      currency: 'USD',
    }

    // Test connection to Teemdrop
    try {
      const response = await createOrder(testOrder)

      await logWebhook({
        orderId: testOrder.id,
        status: 'success',
        message: `Test order processed successfully. Teemdrop Order ID: ${response.id}`
      })

      return NextResponse.json({
        success: true,
        message: 'Test order processed successfully',
        teemdrop_response: response
      })
    } catch (error: any) {
      await logWebhook({
        orderId: testOrder.id,
        status: 'error',
        message: `Test failed: ${error.message}`
      })

      return NextResponse.json({
        success: false,
        message: 'Test order failed',
        error: error.message
      }, { status: 500 })
    }

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: 'Test failed',
      error: error.message
    }, { status: 500 })
  }
}
