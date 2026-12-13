import fs from "fs";
import xmlbuilder from 'xmlbuilder'
import Application from '@ioc:Adonis/Core/Application'

export default class Sitemap {
  public static async run() {
    const {default: Blog} = await import('App/Models/Blog')
    const {default: Product} = await import('App/Models/Product')
    const {default: Category} = await import('App/Models/Category')
    /** مانند بقیه سرویس ها، فضای نام دیتابیس باید داخل run و به صورت lazy import شود چون فایل در مرحله load شدن provider ها (پیش از ثبت Lucid) require می شود */
    const {default: Database} = await import('@ioc:Adonis/Lucid/Database')

    const blogs = await Blog.all()
    const categories = await Category.all()
    const products = await Product.query().preload('photo')

    /** آخرین تغییر هر محصول : تغییر قیمت/موجودی مدل ها یا تاریخ ایجاد خود محصول */
    const productUpdates = await Database.rawQuery(
      'SELECT p.id AS id, GREATEST(p.created_at, MAX(m.updated_at)) AS changed ' +
      'FROM products p LEFT JOIN models m ON m.product_id = p.id ' +
      'GROUP BY p.id, p.created_at'
    )
    const productDate: Record<string, string> = {}
    productUpdates.rows.map(row => productDate[row.id] = this.day(row.changed))

    /** آخرین تغییر هر دسته : جدیدترین تغییر قیمت/موجودی محصولات آن دسته */
    const categoryUpdates = await Database.rawQuery(
      'SELECT cp.category_id AS id, MAX(m.updated_at) AS changed FROM category_product cp ' +
      'LEFT JOIN models m ON m.product_id = cp.product_id GROUP BY cp.category_id'
    )
    const categoryDate: Record<string, string> = {}
    categoryUpdates.rows.map(row => categoryDate[row.id] = this.day(row.changed))

    const blogsXML = {urlset: {'@xmlns': 'http://www.sitemaps.org/schemas/sitemap/0.9', url: [{}]}}
    const today = new Date().toISOString().slice(0, 10)
    const categoriesXML = {
      urlset: {
        '@xmlns': 'http://www.sitemaps.org/schemas/sitemap/0.9',
        url: [
          {loc: 'https://wallexy.ir/', lastmod: today},
          {loc: 'https://wallexy.ir/blog', lastmod: today},
          {loc: 'https://wallexy.ir/contact', lastmod: today},
          {loc: 'https://wallexy.ir/before-buy', lastmod: today},
          {loc: 'https://wallexy.ir/partners', lastmod: today},
          {loc: 'https://wallexy.ir/faq', lastmod: today},
          {loc: 'https://wallexy.ir/measure', lastmod: today},
          {loc: 'https://wallexy.ir/shipping-return', lastmod: today},
          {loc: 'https://wallexy.ir/privacy', lastmod: today},
          {loc: 'https://wallexy.ir/terms', lastmod: today}
        ]
      }
    }
    const productsXML = {urlset: {'@xmlns:image': 'http://www.google.com/schemas/sitemap-image/1.1', '@xmlns': 'http://www.sitemaps.org/schemas/sitemap/0.9', url: [{}]}}
    blogsXML.urlset.url.pop()
    productsXML.urlset.url.pop()

    categories.map(category => categoriesXML.urlset.url.push({
      loc: 'https://wallexy.ir/category/' + encodeURI(category.name.replace(/\s/g, '-')),
      lastmod: categoryDate[category.id] || today
    }))
    blogs.map(blog => blogsXML.urlset.url.push({loc: 'https://wallexy.ir/blog/post/' + blog.id + '/' + encodeURI(blog.title.replace(/\s/g, '-')), lastmod: blog.updatedAt.toISODate()}))
    products.map(product => {
      if (!product.photo) return
      productsXML.urlset.url.push({
        loc: 'https://wallexy.ir/product/' + product.id + '/' + encodeURI(product.name.replace(/\s/g, '-')),
        lastmod: productDate[product.id] || today,
        'image:image': {'image:loc': 'https://static.wallexy.ir' + product.photo.path + product.photo.normal, 'image:caption': product.name}
      })
    })

    var xmlB = xmlbuilder.create(blogsXML).end({pretty: true});
    var xmlC = xmlbuilder.create(categoriesXML).end({pretty: true});
    var xmlP = xmlbuilder.create(productsXML).end({pretty: true});
    /** فایل ایندکس هم باید با هر بار تولید دوباره نوشته شود، وگرنه lastmod آن روی تاریخ commit ثابت می ماند و گوگل سیگنال تازه ای برای خزش مجدد دریافت نمی کند */
    var xmlS = xmlbuilder.create({
      sitemapindex: {
        '@xmlns': 'http://www.sitemaps.org/schemas/sitemap/0.9',
        sitemap: [
          {loc: 'https://wallexy.ir/sitemaps/products.xml', lastmod: today},
          {loc: 'https://wallexy.ir/sitemaps/categories.xml', lastmod: today},
          {loc: 'https://wallexy.ir/sitemaps/blogs.xml', lastmod: today}
        ]
      }
    }).end({pretty: true});

    /**
     * Resolve sitemaps from the application root, so the same code works
     * both in development (project/public) and production (build/public).
     */
    const sitemapsPath = Application.makePath('public', 'sitemaps')
    fs.mkdirSync(sitemapsPath, { recursive: true })

    fs.writeFileSync(sitemapsPath + '/blogs.xml', xmlB);
    fs.writeFileSync(sitemapsPath + '/products.xml', xmlP);
    fs.writeFileSync(sitemapsPath + '/categories.xml', xmlC);
    fs.writeFileSync(sitemapsPath + '/sitemap.xml', xmlS);
  }

  /** تاریخ W3C کوتاه (YYYY-MM-DD) برای تگ lastmod */
  private static day(value: any): string {
    if (!value) return new Date().toISOString().slice(0, 10)
    return new Date(value).toISOString().slice(0, 10)
  }
}
