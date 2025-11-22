import axios from 'axios'

const TEEMDROP_API_URL = process.env.TEEMDROP_API_URL || 'https://api.teemdrop.com/v1'
const TEEMDROP_API_KEY = process.env.TEEMDROP_API_KEY

interface OrderItem {
  product_id: string
  sku: string
  name: string
  quantity: number
  variant?: string
  price: string
}

interface ShippingAddress {
  line1: string
  line2?: string
  city: string
  state: string
  postal_code: string
  country: string
}

interface Customer {
  name: string
  email: string
  phone?: string
  address: ShippingAddress
}

interface Order {
  id: string
  customer: Customer
  items: OrderItem[]
  total: string
  currency: string
}

export async function createOrder(order: Order) {
  if (!TEEMDROP_API_KEY) {
    throw new Error('TEEMDROP_API_KEY is not configured')
  }

  try {
    // Transform order data to Teemdrop format
    const teemdropOrder = {
      external_id: order.id,
      customer: {
        name: order.customer.name,
        email: order.customer.email,
        phone: order.customer.phone,
      },
      shipping_address: {
        name: order.customer.name,
        address1: order.customer.address.line1,
        address2: order.customer.address.line2,
        city: order.customer.address.city,
        state_code: order.customer.address.state,
        zip: order.customer.address.postal_code,
        country_code: order.customer.address.country,
      },
      line_items: order.items.map(item => ({
        product_id: item.product_id,
        sku: item.sku,
        name: item.name,
        quantity: item.quantity,
        variant_label: item.variant,
      })),
      currency: order.currency,
      total: order.total,
    }

    const response = await axios.post(
      `${TEEMDROP_API_URL}/orders`,
      teemdropOrder,
      {
        headers: {
          'Authorization': `Bearer ${TEEMDROP_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000, // 30 second timeout
      }
    )

    return response.data
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.message || error.message
      const statusCode = error.response?.status

      throw new Error(
        `Teemdrop API Error (${statusCode || 'Unknown'}): ${errorMessage}`
      )
    }

    throw new Error(`Failed to create Teemdrop order: ${error.message}`)
  }
}

export async function getOrderStatus(teemdropOrderId: string) {
  if (!TEEMDROP_API_KEY) {
    throw new Error('TEEMDROP_API_KEY is not configured')
  }

  try {
    const response = await axios.get(
      `${TEEMDROP_API_URL}/orders/${teemdropOrderId}`,
      {
        headers: {
          'Authorization': `Bearer ${TEEMDROP_API_KEY}`,
        },
        timeout: 10000,
      }
    )

    return response.data
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const errorMessage = error.response?.data?.message || error.message
      throw new Error(`Failed to get order status: ${errorMessage}`)
    }

    throw new Error(`Failed to get order status: ${error.message}`)
  }
}
