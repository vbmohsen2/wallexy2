import {HttpContextContract} from '@ioc:Adonis/Core/HttpContext'
import User from "App/Models/User";
import Limit from "App/Models/Limit";
import Comment from "App/Models/Comment";
import Order from "App/Models/Order";
import Setting from "App/Models/Setting";
import Notification from 'App/Models/Notification';
import Product from 'App/Models/Product';
import Category from 'App/Models/Category';
import {DateTime} from 'luxon';
import Slide from 'App/Models/Slide';
import Shared from "App/Helpers/Shared";
import Drive from "@ioc:Adonis/Core/Drive";
import FileSystem from 'App/Helpers/FileSystem';
import ManageProduct from 'App/Listeners/ManageProduct';
import Validation from "App/Helpers/Validation";
import Message from "App/Helpers/Message";
import SMS from "App/Helpers/SMS";

export default class AdminsController {

  public async settings({inertia}: HttpContextContract) {
    return inertia.render('admin/settings', {checkout: await Setting.checkout()})
  }

  public async updateSettings({request, response}: HttpContextContract) {
    const payload = await request.validate({schema: Validation.settings(), messages: Message.getMessage()})
    await Setting.put(Setting.CHECKOUT, payload.method === 'invoice' ? 'invoice' : 'bank')
    await Setting.put(Setting.HOURS, payload.hours.toString())
    return response.ok({checkout: await Setting.checkout()})
  }

  public async user({request, response}: HttpContextContract) {
    const user = await User.findOrFail(request.param('number'))
    return response.ok(user)
  }

  public async ban({request, response}: HttpContextContract) {
    const user = await User.findOrFail(request.param('number'))
    await Limit.create({number: user.number, type: 'ban'})
    return response.ok(true)
  }

  public async slides({inertia}: HttpContextContract) {
    const brands = await Slide.query().where('type', 'brand')
    const middles = await Slide.query().where('type', 'middle')
    const slides = await Slide.query().whereIn('type', ['mobile', 'desktop'])
    const banners = await Slide.query().where('type', 'like', 'banner%')
    return inertia.render('admin/slides', {slides, banners, middles, brands})
  }

  public async storeSlide({request, response}: HttpContextContract) {
    const image = request.file('photo')!
    await image.moveToDisk('slides/' + request.input('type'))
    await Slide.create({
      type: request.input('type'),
      path: '/slides/' + request.input('type') + '/' + image.fileName,
      link: request.input('link'),
      text: request.input('text')
    })
    const brands = await Slide.query().where('type', 'brand')
    const middles = await Slide.query().where('type', 'middle')
    const slides = await Slide.query().whereIn('type', ['mobile', 'desktop'])
    const banners = await Slide.query().where('type', 'like', 'banner%')
    return response.ok({slides, banners, middles, brands})
  }

  public async destroySlide({request, response}: HttpContextContract) {
    const slide = await Slide.findOrFail(request.param('slide'))
    await Drive.delete(FileSystem.PATH + slide.path);
    await slide.delete()
    const brands = await Slide.query().where('type', 'brand')
    const middles = await Slide.query().where('type', 'middle')
    const slides = await Slide.query().whereIn('type', ['mobile', 'desktop'])
    const banners = await Slide.query().where('type', 'like', 'banner%')
    return response.ok({slides, middles: middles, banners, brands})
  }

  public async orders({request, inertia}: HttpContextContract) {
    const perPage = 8
    const type = request.input('type')
    const number = request.input('number')
    const sort = ['newest', 'oldest', 'expensive', 'cheap'].includes(request.input('sort')) ? request.input('sort') : 'newest'
    const page = Math.max(parseInt(request.input('page')) || 1, 1)

    const query = Order.query().whereIn('state', type ? [parseInt(type)] : [0, 3, 4, 5, 6, 7])
    if (number) {
      const user = await User.findBy('number', number)
      query.where('user_id', user ? user.id : 0)
    }
    if (sort === 'oldest') {
      query.orderBy('created_at', 'asc')
    } else if (sort === 'expensive' || sort === 'cheap') {
      // قیمت مؤثر سفارش، دقیقاً مطابق getOrderPrice در resources/js/loader.js:
      // سفارش فاکتوری (method = 2) = مبلغ قفل‌شده در total , سفارش درگاهی = جمع ردیف‌های bags
      const priceExpr = `CASE
        WHEN orders.method = 2 AND NULLIF(orders.total, '') IS NOT NULL THEN NULLIF(orders.total, '')::numeric
        ELSE COALESCE((
          SELECT SUM(
            CASE
              WHEN bags.width > 0 AND bags.height > 0
                THEN bags.count * (NULLIF(bags.price, '')::numeric * (1 - bags.percent / 100.0) * (bags.width / 100.0 * bags.height / 100.0))
              ELSE bags.count * (NULLIF(bags.price, '')::numeric * (1 - bags.percent / 100.0))
            END
          )
          FROM bags WHERE bags.order_id = orders.id
        ), 0)
      END`
      query.orderByRaw(priceExpr + (sort === 'expensive' ? ' DESC' : ' ASC'))
    } else {
      query.orderBy('created_at', 'desc')
    }
    const result = await query.preload('bags').paginate(page, perPage)
    return inertia.render('admin/orders/index', {
      orders: [...result],
      ordersPage: result.currentPage,
      ordersPages: result.lastPage,
      ordersType: type ? String(type) : '',
      ordersNumber: number ? String(number) : '',
      ordersSort: sort,
    })
  }

  public async showOrder({request, inertia}: HttpContextContract) {
    const order = await Order.findOrFail(request.param('order'))
    await order.load('bags')
    await order.load('user')
    await order.load('banks', q => q.where('mode', 'advance'))
    return inertia.render('admin/orders/show', {order})
  }

  public async updateOrder({request, response}: HttpContextContract) {
    const order = await Order.findOrFail(request.param('order'))
    order.state = request.input('state')
    order.days = request.input('days')
    order.tracking = request.input('tracking')
    await order.save()
    await order.load('user')
    await order.load('bags')
    await order.load('banks')
    if (order.state === 4 && request.input('days')) {
      const date = DateTime.now().plus({days: parseInt(request.input('days'))}).setLocale('fa').toLocaleString({year: 'numeric', month: '2-digit', day: '2-digit'})
      await SMS.send(order.user.number, order.id.toString(), date)
    }
    return response.ok({order})
  }

  /** صدور فاکتور : بروزرسانی قیمت مدل ها , قفل مبلغ سفارش و ارسال پیامک 62267 */
  public async issueInvoice({request, response}: HttpContextContract) {
    const order = await Order.findOrFail(request.param('order'))
    if (order.state !== 6) return response.unprocessableEntity('این سفارش در انتظار صدور فاکتور نیست')
    const payload = await request.validate({schema: Validation.invoice(), messages: Message.getMessage()})
    await order.load('bags')
    // گذر اول : همه ردیف ها بررسی می‌شوند , تا اگر سفارش نامعتبر است هیچ ردیفی در دیتابیس تغییر نکرده باشد
    const rows: Array<{ bag: any, product: any, model: any, item: any, off: boolean, wanted: number, count: number }> = []
    for (const bag of order.bags) {
      const product = await Product.findOrFail(bag.pid)
      await product.load('models')
      const model = product.models.find(model => model.name === bag.model)
      if (!model) return response.unprocessableEntity('محصول ' + bag.name + ' دیگر وجود ندارد , سفارش را لغو کنید')
      const item = payload.bags.find(data => data.id === bag.id)
      const off = !!item && item.available === 0
      // count و max ستون bigint هستند و لوکید آن‌ها را رشته می‌دهد , پس parseInt لازم است
      const wanted = parseInt(String(bag.count))
      const count = off ? wanted : (item && item.count ? item.count : wanted)
      if (!off && count > parseInt(String(model.count))) return response.unprocessableEntity('تعداد موجود ' + bag.name + ' فقط ' + model.count + ' عدد است , برای ناموجود کردن ردیف آن را علامت بزنید')
      rows.push({bag, product, model, item, off, wanted, count})
    }
    if (!rows.some(row => !row.off)) return response.unprocessableEntity('همه ردیف های این سفارش ناموجود است , فاکتوری صادر نمی‌شود')
    let price = 0
    for (const row of rows) {
      const {bag, product, model, item, off, wanted, count} = row
      // ردیف ناموجود : مبلغی در فاکتور ندارد , قیمت مدل در سایت تغییر نمی‌کند و از فاکتور هم حذف نمی‌شود
      if (off) {
        if (bag.available !== 0) await bag.merge({available: 0}).save()
        continue
      }
      if (item && (item.price !== model.price || item.percent !== model.percent)) {
        await ManageProduct.applyPrice(product, model, item.price, item.percent)
      }
      // تعداد درخواستی مشتری , فقط وقتی که ادمین تعداد را کم کرده باشد نگه داشته می‌شود
      const base = bag.requested ? parseInt(String(bag.requested)) : wanted
      await bag.merge({
        price: model.price,
        percent: model.percent,
        max: model.count,
        available: 1,
        count: count,
        requested: count === base ? null : base,
      }).save()
      price += Shared.line(bag, parseInt(model.calculated))
    }
    price = Math.round(price)
    if (price < 1000) return response.unprocessableEntity('مبلغ فاکتور معتبر نیست')
    const time = await Setting.time()
    order.total = price.toString()
    order.method = 2
    order.state = 7
    order.invoiceAt = DateTime.now()
    order.invoiceDue = DateTime.now().plus({hours: await Setting.hours()})
    await order.save()
    await order.load('user')
    await SMS.factor(order.user.number, time, 'profile/factor/' + order.id)
    await Notification.create({userId: order.userId, text: 'فاکتور سفارش ' + order.id + ' صادر شد , ' + time + ' برای پرداخت فرصت دارید'})
    return response.ok({order})
  }

  public async resendInvoice({request, response}: HttpContextContract) {
    const order = await Order.findOrFail(request.param('order'))
    if (order.state !== 7) return response.badRequest()
    await order.load('user')
    await SMS.factor(order.user.number, await Setting.time(), 'profile/factor/' + order.id)
    return response.ok({done: true})
  }

  public async categories({inertia}: HttpContextContract) {
    const categories = await Category.query().preload("children").where("parent_id", 0)
    return inertia.render('admin/categories', {categories})
  }

  public async updateCategory({request, response}: HttpContextContract) {
    const price = request.input('price')
    const discount = request.input('discount')
    const category = await Category.findOrFail(request.param('category'))
    const products = await Product.query().where('category_id', category.id).preload('models')

    await Promise.all(products.map(async product => {
      await Promise.all(product.models.map(async model => {
        model.price = price
        model.percent = parseInt(discount)
        await model.save()
        await model.refresh()
        await product.merge({price: model.calculated}).save()
      }))
    }))
    
    const categories = await Shared.children(category.id)
    await Promise.all(categories.map(async category => {
      await category.load('products', q => q.first())
      category.price = category.products[0].price
      await category.save()
    }))
    response.ok(true)
  }

  public async products({inertia}: HttpContextContract) {
    const categories = await Category.query().preload("children").where("parent_id", 0)
    return inertia.render('admin/products', {categories})
  }

  public async updateProduct({request, response}: HttpContextContract) {
    const type = request.input('type') === 'available'
    const products = await Product.query().preload('models').whereIn('code', request.input('codes'))
    products.map(async product => {
      product.models.map(async model => {
        model.count = type ? 1000000 : 0
        model.save()
      })
      await product.load('model')
      product.price = type ? '0' : product.model.calculated
      await product.save()
    })
    response.ok({done: 'ok'})
  }

  public async inventory({request, response}: HttpContextContract) {
    const categoty = await Category.findOrFail(request.param('category'))
    await categoty.load('products', (q) => {
      q.preload('model')
    })
    const list: Array<string> = [];
    categoty.products.forEach(product => {
      if (product.model.count === 0) list.push(product.code)
    })
    response.ok(list)
  }

  public async comments({inertia}: HttpContextContract) {
    const comments = await Comment.query().preload('product', function (q) {
      q.preload('photo')
    }).preload('user').where('state', 0)
    return inertia.render('admin/comments', {comments})
  }

  public async updateComment({request, response}: HttpContextContract) {
    const comment = await Comment.findOrFail(request.param('comment'))
    comment.state = request.input('state')
    await comment.save()
    await comment.load('product')
    comment.state === 0 && await Notification.create({userId: comment.userId, text: 'کامنت شما با عنوان ' + comment.title + ' برای محصول ' + comment.product.name + ' تایید نشد'})
    return response.ok(true)
  }

  public async answerComment({request, response}: HttpContextContract) {
    const comment = await Comment.findOrFail(request.param('comment'))
    comment.answer = request.input('answer')
    await comment.save()
    return response.ok(true)
  }

}
