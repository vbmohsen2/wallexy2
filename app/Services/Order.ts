import {DateTime} from "luxon";

export default class Order {
  public static async run() {
    const {default: Order} = await import('App/Models/Order')
    const {default: Product} = await import('App/Models/Product')
    const {default: SMS} = await import('App/Helpers/SMS')
    const now = DateTime.now()
    const orders = await Order.query().preload('bags').where('state', 2).where('cancel_at', '<', now.minus({seconds: 30}).toISO())
    orders.map(async order => {
      order.bags.filter(bag => bag.available !== 0).map(async bag => {
        const product = await Product.find(bag.pid)
        if (!product) return
        await product.load('models')
        const model = product.models.find(model => model.name === bag.model)
        if (!model) return
        // count در bags از نوع bigint است و لوکید آن را رشته می‌دهد , پس parseInt لازم است وگرنه + به چسبیدن عدد تبدیل می‌شود
        await model.merge({count: parseInt(String(model.count)) + parseInt(String(bag.count))}).save()
      });
      // سفارش فاکتوری که فقط درگاه رها شده , تا پایان مهلت فاکتور قابل پرداخت می ماند
      order.state = order.method === 2 && order.invoiceDue && order.invoiceDue > now ? 7 : 0
      await order.save()
    })
    const invoices = await Order.query().preload('user').where('state', 7).where('invoice_due', '<', now.toISO())
    invoices.map(async order => {
      order.state = 0
      await order.save()
      await SMS.cancel(order.user.number, order.id.toString())
    })
  }
}
