import {DateTime} from "luxon";

export default class Order {
  public static async run() {
    const {default: Order} = await import('App/Models/Order')
    const {default: Product} = await import('App/Models/Product')
    const {default: SMS} = await import('App/Helpers/SMS')
    const now = DateTime.now()
    const orders = await Order.query().preload('bags').where('state', 2).where('cancel_at', '<', now.minus({seconds: 30}).toISO())
    orders.map(async order => {
      order.bags.map(async bag => {
        const product = await Product.find(bag.pid)
        if (!product) return
        await product.load('models')
        const model = product.models.find(model => model.name === bag.model)
        if (!model) return
        await model.merge({count: model.count + bag.count}).save()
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
