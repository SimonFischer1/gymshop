// Netlify function: netlify/functions/create-checkout-session.js
// Similar to the Vercel function above — Netlify uses `exports.handler`.
const path = require('path')
const fs = require('fs')
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)

exports.handler = async function(event, context) {
  if(event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' }
  try{
    const payload = JSON.parse(event.body)
    const {items, successUrl, cancelUrl} = payload
    if(!items || !Array.isArray(items) || items.length===0) return { statusCode:400, body: JSON.stringify({error:'No items'}) }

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
      success_url: successUrl || (process.env.URL + '/success.html'),
      cancel_url: cancelUrl || (process.env.URL || '')
    })

    return { statusCode: 200, body: JSON.stringify({url: session.url}) }
  }catch(err){
    console.error(err)
    return { statusCode: 500, body: JSON.stringify({error: err.message || 'Server error'}) }
  }
}
