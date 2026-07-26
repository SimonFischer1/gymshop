// Vercel serverless function: api/create-checkout-session.js
// This endpoint creates a Stripe Checkout Session from posted cart items.
// IMPORTANT: Set STRIPE_SECRET_KEY in your deployment environment (Vercel/Netlify) before deploying.

const path = require('path')
const fs = require('fs')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({error: 'Method not allowed'})
  try{
    const {items, successUrl, cancelUrl} = req.body
    if(!items || !Array.isArray(items) || items.length===0) return res.status(400).json({error:'No items'})

    // Load product data from products.json
    const productsPath = path.resolve(process.cwd(), 'products.json')
    const products = JSON.parse(fs.readFileSync(productsPath,'utf8'))

    const line_items = items.map(it => {
      const p = products.find(x=>x.id===it.id)
      if(!p) throw new Error('Invalid product: ' + it.id)
      return {
        price_data: {
          currency: 'eur',
          product_data: { name: p.name },
          unit_amount: Math.round(p.price * 100)
        },
        quantity: it.qty
      }
    })

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: successUrl || (req.headers.origin + '/success.html'),
      cancel_url: cancelUrl || (req.headers.origin || '')
    })

    res.status(200).json({url: session.url})
  }catch(err){
    console.error(err)
    res.status(500).json({error: err.message || 'Server error'})
  }
}
