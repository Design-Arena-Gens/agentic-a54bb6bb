import { NextRequest, NextResponse } from 'next/server'
import { createOrder } from '@/lib/teemdrop'
import { logWebhook } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    const webhookSecret = process.env.PAGEPILOT_WEBHOOK_SECRET

    // Verify webhook signature if secret is configured
    if (webhookSecret) {
      const signature = request.headers.get('x-pagepilot-signature')
      if (!signature) {
        return NextResponse.json(
          { error: 'Missing signature' },
          { status: 401 }
        )
      }
      // Add signature verification logic here based on PagePilot's documentation
    }

    const payload = await request.json()

    // Extract order data from PagePilot webhook
    const order = {
      id: payload.order_id || payload.id,
      customer: {
        name: payload.customer?.name || `${payload.customer?.first_name} ${payload.customer?.last_name}`,
        email: payload.customer?.email,
        phone: payload.customer?.phone,
        address: {
          line1: payload.shipping_address?.address1 || payload.shipping_address?.line1,
          line2: payload.shipping_address?.address2 || payload.shipping_address?.line2,
          city: payload.shipping_address?.city,
          state: payload.shipping_address?.state || payload.shipping_address?.province,
          postal_code: payload.shipping_address?.zip || payload.shipping_address?.postal_code,
          country: payload.shipping_address?.country,
        }
      },
      items: payload.line_items?.map((item: any) => ({
        product_id: item.product_id || item.variant_id,
        sku: item.sku,
        name: item.name || item.title,
        quantity: item.quantity,
        variant: item.variant_title,
        price: item.price,
      })) || [],
      total: payload.total_price || payload.total,
      currency: payload.currency || 'USD',
    }

    // Validate required fields
    if (!order.id || !order.customer?.email || !order.items?.length) {
      await logWebhook({
        orderId: order.id || 'unknown',
        status: 'error',
        message: 'Invalid order data: missing required fields'
      })

      return NextResponse.json(
        { error: 'Invalid order data' },
        { status: 400 }
      )
    }

    // Forward order to Teemdrop
    try {
      const teemdropResponse = await createOrder(order)

      await logWebhook({
        orderId: order.id,
        status: 'success',
        message: `Order forwarded to Teemdrop successfully. Teemdrop Order ID: ${teemdropResponse.id}`
      })

      return NextResponse.json({
        success: true,
        message: 'Order processed successfully',
        teemdrop_order_id: teemdropResponse.id
      })
    } catch (teemdropError: any) {
      await logWebhook({
        orderId: order.id,
        status: 'error',
        message: `Failed to forward to Teemdrop: ${teemdropError.message}`
      })

      return NextResponse.json(
        {
          error: 'Failed to process order with Teemdrop',
          details: teemdropError.message
        },
        { status: 500 }
      )
    }

  } catch (error: any) {
    console.error('Webhook processing error:', error)

    await logWebhook({
      orderId: 'unknown',
      status: 'error',
      message: `Webhook processing failed: ${error.message}`
    })

    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    service: 'PagePilot to Teemdrop Webhook',
    status: 'active',
    method: 'POST',
    description: 'Receives order webhooks from PagePilot and forwards to Teemdrop'
  })
}
