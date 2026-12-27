import {HttpContextContract} from "@ioc:Adonis/Core/HttpContext"
import Validation from "App/Helpers/Validation"
import Message from "App/Helpers/Message"
import Product from "App/Models/Product"
import Model from "App/Models/Model"
import Favourite from "App/Models/Favourite"
import Comment from "App/Models/Comment"
import Event from "@ioc:Adonis/Core/Event"
import FileSystem from "App/Helpers/FileSystem"
import sharp from "sharp"
import Drive from "@ioc:Adonis/Core/Drive"
import Like from "App/Models/Like"
import Order from "App/Models/Order"
import Bag from "App/Models/Bag"
import Shared from "App/Helpers/Shared"
import GalleryPhoto from "App/Models/GalleryPhoto"

export default class ProductsController {

  public async index({request, response}: HttpContextContract) {
    const products = await Product.query().preload('models').preload('photo').whereIn('id', request.input('list').split(',').filter((el: string) => el !== '').map((el: string) => parseInt(el)))
    return response.ok(products)
  }

  public async create({request, inertia, response}: HttpContextContract) {
    if (!request.header('id')) return response.redirect('/')
    return inertia.render('product/create', {category: request.header('id')})
  }

  public async store({request, response}: HttpContextContract) {
    const payload = await request.validate({
      schema: Validation.product(),
      messages: Message.getMessage(),
    })
    const product = await Product.create(payload)
    await Event.emit("new:product", {product, ...payload})
    return response.created({id: product.id, name: product.name})
  }

  public async slug({request, inertia}: HttpContextContract) {
    const product = await Shared.product(request, "slug")
    product.flag = !!request.header('category')
    return inertia.render('product/show', {product})
  }

  public async show({request, response}: HttpContextContract) {
    const product = await Shared.product(request, "id")
    product.flag = !!request.header('category')
    return response.ok(product)
  }

  public async gallery({request, inertia}: HttpContextContract) {
    const product = await Product.query()
      .preload('category')
      .preload('models')
      .preload('photo')
      .where('id', request.param('id'))
      .firstOrFail()
    const perPage = 24
    const countRows = await GalleryPhoto.query().where('product_id', product.id).count('* as total')
    const total = Number(countRows[0]?.$extras?.total || 0)
    const lastPage = Math.max(1, Math.ceil(total / perPage))
    const requested = parseInt(request.input('page', '1'), 10)
    const currentPage = Math.min(Math.max(1, isFinite(requested) ? requested : 1), lastPage)
    const photos = total === 0 ? [] : await product.related('gallery').query()
      .orderBy('sort_order').orderBy('id')
      .offset((currentPage - 1) * perPage)
      .limit(perPage)
    return inertia.render('product/gallery', {
      product: {
        id: product.id,
        name: product.name,
        normalized: product.normalized,
        category: product.category ? {id: product.category.id, name: product.category.name} : null,
        photo: product.photo ? product.photo.serialize() : null,
      },
      photos: photos.map(photo => photo.serialize()),
      pagination: {page: currentPage, perPage, total, lastPage},
    })
  }

  public async edit({request, inertia}: HttpContextContract) {
    const product = await Product.query().preload('photos').preload('gallery').preload('models').where('id', request.param('id')).firstOrFail()
    return inertia.render('product/edit', {product})
  }

  public async duplicate({request, inertia}: HttpContextContract) {
    const product = await Product.query().preload('photos').preload('models').where('id', request.param('pid')).firstOrFail()
    return inertia.render('product/duplicate', {product})
  }

  public async update({request, response}: HttpContextContract) {
    const payload = await request.validate({
      schema: Validation.product(),
      messages: Message.getMessage(),
    })
    const product = await Product.findOrFail(request.param('id'))
    await Event.emit("update:product", {id: product.id, ...payload})
    return response.ok({done: "ok"})
  }

  public async destroy({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param("id"))
    await product.related("categories").sync([])
    await product.load('photos')
    await product.load('gallery')
    await this.removeFile(product.video)
    await this.removeFile(product.document)
    await Promise.all(product.photos.map(async photo => {
      await Drive.delete(FileSystem.PATH + photo.path + photo.orginal)
      await Drive.delete(FileSystem.PATH + photo.path + photo.small)
      await Drive.delete(FileSystem.PATH + photo.path + photo.normal)
      await Drive.delete(FileSystem.PATH + photo.path + photo.large)
    }))
    await Promise.all(product.gallery.map(photo => this.removeGalleryFiles(photo)))
    await product.delete()
    return response.ok({done: "ok"})
  }

  public async model({request, response}: HttpContextContract) {
    const model = await Model.findOrFail(request.param("m"))
    await model.load('prices')
    return response.ok(model.prices)
  }

  public async description({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param("pid"))
    await product.merge({description: request.input("description")}).save()
    return response.ok({done: "ok"})
  }

  public async favourite({request, response, auth}: HttpContextContract) {
    const product = await Product.findOrFail(request.param("pid"))
    const user = await auth.use("web").user!
    const favourite = await Favourite.query()
      .where("user_id", user.id)
      .where("product_id", product.id)
      .first()
    if (favourite) {
      await favourite.delete()
      return response.ok({type: 0})
    } else {
      await product.related("favourites").create({userId: user.id})
      return response.ok({type: 1})
    }
  }

  public async heart({request, response, auth}: HttpContextContract) {
    const product = await Product.findOrFail(request.param("pid"))
    const user = await auth.use("web").user!
    const favourite = await Favourite.query()
      .where("user_id", user.id)
      .where("product_id", product.id)
      .first()
    if (favourite) {
      return response.ok({type: 1})
    } else {
      return response.noContent()
    }
  }

  public async comment({request, response, auth}: HttpContextContract) {
    const payload = await request.validate({
      schema: Validation.comment(),
      messages: Message.getMessage(),
    })
    const user = await auth.use("web").user!
    const product = await Product.findOrFail(request.param("pid"))
    const hasComment = await Comment.query().where("user_id", user.id).where("product_id", product.id).first()
    if (hasComment) return response.forbidden()
    if (!user.firstName) return response.badRequest()
    const orders = await Order.query().where('user_id', user.id).where('state', '>', 2)
    const list = orders.map((order) => order.id)
    const bag = await Bag.query().whereIn('order_id', list).where('pid', product.id).first()
    const comment = await product.related("comments").create({...payload, userId: user.id})
    if (bag) await comment.merge({buyer: 1}).save()
    return response.ok({done: "ok"})
  }

  public async like({request, response, auth}: HttpContextContract) {
    const like = request.input("type") === "like"
    const comment = await Comment.findOrFail(request.param("cid"))
    const user = await auth.use("web").user!
    if (like) {
      const likeExist = await Like.query().where("user_id", user.id).where("comment_id", comment.id).whereNotNull("like").first()
      if (likeExist) {
        await Like.query().where("user_id", user.id).where("comment_id", comment.id).whereNotNull("like").delete()
        return response.ok({type: 1})
      } else {
        const dislikeExist = await Like.query().where("user_id", user.id).where("comment_id", comment.id).whereNotNull("dislike").first()
        if (dislikeExist) {
          await Like.query().where("user_id", user.id).where("comment_id", comment.id).whereNotNull("dislike").delete()
          await Like.create({userId: user.id, commentId: comment.id, like: 1,})
          return response.ok({type: 2})
        } else {
          await Like.create({userId: user.id, commentId: comment.id, like: 1,})
          return response.ok({type: 3})
        }
      }
    } else {
      const dislikeExist = await Like.query().where("user_id", user.id).where("comment_id", comment.id).whereNotNull("dislike").first()
      if (dislikeExist) {
        await Like.query().where("user_id", user.id).where("comment_id", comment.id).whereNotNull("dislike").delete()
        return response.ok({type: 1})
      } else {
        const likeExist = await Like.query().where("user_id", user.id).where("comment_id", comment.id).whereNotNull("like").first()
        if (likeExist) {
          await Like.query().where("user_id", user.id).where("comment_id", comment.id).whereNotNull("like").delete()
          await Like.create({userId: user.id, commentId: comment.id, dislike: 1})
          return response.ok({type: 2})
        } else {
          await Like.create({userId: user.id, commentId: comment.id, dislike: 1})
          return response.ok({type: 3})
        }
      }
    }
  }

  public async photos({request, response}) {
    const images = request.files("photos")
    const product = await Product.findOrFail(request.param("pid"))
    for (let image of images) {
      await image.moveToDisk("products/" + FileSystem.getDate())
      let photo = await sharp(image.filePath)
      await photo.metadata().then(async function (metadata) {
        return await photo
          .resize(metadata.width > metadata.height ? {width: 1200} : {height: 1200})
          .toFile(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/orginal-" + image.fileName)
      })
      await sharp(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/orginal-" + image.fileName)
        .resize(750, 750).toFile(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/lg-" + image.fileName)
      await sharp(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/lg-" + image.fileName)
        .resize(400, 400).toFile(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/md-" + image.fileName)
      await sharp(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/md-" + image.fileName)
        .resize(100, 100).toFile(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/sm-" + image.fileName)
      await product.related("photos").create({
        orginal: 'orginal-' + image.fileName,
        small: 'sm-' + image.fileName,
        normal: 'md-' + image.fileName,
        large: 'lg-' + image.fileName,
        path: "/products/" + FileSystem.getDate() + "/",
      })
      await Drive.delete(image.filePath)
    }
    return response.ok('id')
  }

  public async photo({request, response}) {
    const photo = request.file("photo")
    await photo.moveToDisk("products/" + FileSystem.getDate())
    let upload = await sharp(photo.filePath)
    await upload.metadata().then(async function (metadata) {
      return await upload
        .resize(metadata.width > metadata.height ? {width: 1200} : {height: 1200})
        .toFile(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/orginal-" + photo.fileName)
    })
    await sharp(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/orginal-" + photo.fileName)
      .resize(750, 750).toFile(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/lg-" + photo.fileName)
    await sharp(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/lg-" + photo.fileName)
      .resize(400, 400).toFile(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/md-" + photo.fileName)
    await sharp(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/md-" + photo.fileName)
      .resize(100, 100).toFile(FileSystem.PATH + "/products/" + FileSystem.getDate() + "/sm-" + photo.fileName)
    await Drive.delete(photo.filePath)
    return response.ok({
      orginal: 'orginal-' + photo.fileName,
      small: 'sm-' + photo.fileName,
      normal: 'md-' + photo.fileName,
      large: 'lg-' + photo.fileName,
      path: "/products/" + FileSystem.getDate() + "/",
    })
  }

  public async galleryUpload({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param("pid"))
    const images = request.files("images", {size: "12mb", extnames: ["jpg", "jpeg", "png", "webp"]})
    if (!images || images.length === 0) {
      return response.unprocessableEntity({message: "لطفا حداقل یک تصویر برای گالری انتخاب کنید."})
    }
    const invalid = images.find(image => !image.isValid)
    if (invalid) {
      const error = invalid.errors[0]
      const message = error && error.type === "size"
        ? "حجم هر تصویر گالری نباید بیشتر از ۱۲ مگابایت باشد."
        : "فرمت تصویر مجاز نیست. فرمت‌های مجاز: jpg, jpeg, png, webp"
      return response.unprocessableEntity({message})
    }
    let names: any = request.input("names", [])
    let alts: any = request.input("alts", [])
    if (!Array.isArray(names)) names = [names]
    if (!Array.isArray(alts)) alts = [alts]
    const lastRows = await GalleryPhoto.query().where("product_id", product.id).max("sort_order as max")
    let sortOrder = Number(lastRows[0]?.$extras?.max || 0)
    const directory = "products/" + FileSystem.getDate()
    for (let i = 0; i < images.length; i++) {
      const image: any = images[i]
      const baseName = (String(image.clientName || image.fileName || "").split(/[\\/]/).pop() || "").replace(/\.[^.]+$/, "").trim()
      const name = String(names[i] || "").trim() || baseName
      const alt = String(alts[i] || "").trim() || baseName
      await image.moveToDisk(directory)
      const prefix = FileSystem.PATH + "/" + directory + "/"
      const original = await sharp(image.filePath)
      const metadata = await original.metadata()
      await sharp(image.filePath)
        .resize(metadata.width > metadata.height ? {width: 1200} : {height: 1200})
        .toFile(prefix + "orginal-" + image.fileName)
      await sharp(prefix + "orginal-" + image.fileName)
        .resize(750, 750).toFile(prefix + "lg-" + image.fileName)
      await sharp(prefix + "lg-" + image.fileName)
        .resize(400, 400).toFile(prefix + "md-" + image.fileName)
      await sharp(prefix + "md-" + image.fileName)
        .resize(100, 100).toFile(prefix + "sm-" + image.fileName)
      sortOrder++
      await product.related("gallery").create({
        orginal: "orginal-" + image.fileName,
        small: "sm-" + image.fileName,
        normal: "md-" + image.fileName,
        large: "lg-" + image.fileName,
        path: "/" + directory + "/",
        name,
        alt,
        sortOrder,
      })
      await Drive.delete(image.filePath)
    }
    const gallery = await product.related("gallery").query().orderBy("sort_order").orderBy("id")
    return response.ok(gallery)
  }

  public async galleryUpdate({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param("pid"))
    const photo = await GalleryPhoto.query().where("product_id", product.id).where("id", request.param("id")).firstOrFail()
    const name = String(request.input("name", photo.name) || "").trim()
    const alt = String(request.input("alt", photo.alt) || "").trim()
    await photo.merge({name, alt}).save()
    return response.ok(photo)
  }

  public async galleryOrder({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param("pid"))
    const ids = request.input("ids", [])
    if (!Array.isArray(ids)) return response.unprocessableEntity({message: "ترتیب تصاویر نامعتبر است."})
    const gallery = await product.related("gallery").query()
    const owned = new Set(gallery.map(photo => photo.id))
    if (ids.length !== owned.size || !ids.every(id => owned.has(Number(id)))) {
      return response.unprocessableEntity({message: "ترتیب تصاویر نامعتبر است."})
    }
    for (let i = 0; i < ids.length; i++) {
      await GalleryPhoto.query().where("product_id", product.id).where("id", ids[i]).update({sort_order: i + 1})
    }
    const updated = await product.related("gallery").query().orderBy("sort_order").orderBy("id")
    return response.ok(updated)
  }

  public async galleryDelete({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param("pid"))
    const photo = await GalleryPhoto.query().where("product_id", product.id).where("id", request.param("id")).firstOrFail()
    await this.removeGalleryFiles(photo)
    await photo.delete()
    return response.ok(true)
  }

  private async removeGalleryFiles(photo: GalleryPhoto) {
    await Drive.delete(FileSystem.PATH + photo.path + photo.orginal)
    await Drive.delete(FileSystem.PATH + photo.path + photo.small)
    await Drive.delete(FileSystem.PATH + photo.path + photo.normal)
    await Drive.delete(FileSystem.PATH + photo.path + photo.large)
  }

  public async delete({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param("pid"))
    await product.load("photo", q => q.where("id", request.param("id")))
    await Drive.delete(FileSystem.PATH + product.photo.path + product.photo.orginal)
    await Drive.delete(FileSystem.PATH + product.photo.path + product.photo.small)
    await Drive.delete(FileSystem.PATH + product.photo.path + product.photo.normal)
    await Drive.delete(FileSystem.PATH + product.photo.path + product.photo.large)
    await product.related("photos").query().where("id", request.param("id")).delete()
    return response.ok(true)
  }

  public async video({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param('pid'))
    const video = request.file('video', {
      size: '200mb',
      extnames: ['mp4', 'webm', 'ogg'],
    })
    if (!video) return response.unprocessableEntity({message: 'فایل ویدیویی انتخاب نشده است.'})
    if (!video.isValid) {
      const error = video.errors[0]
      const message = error.type === 'size'
        ? 'حجم فایل ویدیویی نباید بیشتر از ۲۰۰ مگابایت باشد.'
        : 'فرمت فایل ویدیویی مجاز نیست. فرمت‌های مجاز: mp4, webm, ogg'
      return response.unprocessableEntity({message})
    }
    const old = product.video
    const path = await this.upload(video, 'products/media/' + FileSystem.getDate())
    await product.merge({
      video: path,
      videoName: video.clientName,
      videoSize: video.size,
      aparatUrl: null,
    }).save()
    await this.removeFile(old)
    return response.ok(product)
  }

  public async destroyVideo({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param('pid'))
    await this.removeFile(product.video)
    await product.merge({video: null, videoName: null, videoSize: null}).save()
    return response.ok(product)
  }

  public async document({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param('pid'))
    const document = request.file('document', {
      size: '100mb',
      extnames: ['pdf', 'zip'],
    })
    if (!document) return response.unprocessableEntity({message: 'فایل انتخاب نشده است.'})
    if (!document.isValid) {
      const error = document.errors[0]
      const message = error.type === 'size'
        ? 'حجم فایل نباید بیشتر از ۱۰۰ مگابایت باشد.'
        : 'فرمت فایل مجاز نیست. فرمت‌های مجاز: pdf, zip'
      return response.unprocessableEntity({message})
    }
    const old = product.document
    const path = await this.upload(document, 'products/media/' + FileSystem.getDate())
    await product.merge({
      document: path,
      documentName: document.clientName,
      documentSize: document.size,
      documentType: document.extname || null,
    }).save()
    await this.removeFile(old)
    return response.ok(product)
  }

  public async destroyDocument({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param('pid'))
    await this.removeFile(product.document)
    await product.merge({
      document: null,
      documentName: null,
      documentSize: null,
      documentType: null,
    }).save()
    return response.ok(product)
  }

  public async aparatUrl({request, response}: HttpContextContract) {
    const product = await Product.findOrFail(request.param('pid'))
    const body = request.body()
    const url = body.aparat_url
    const deleteVideo = body.delete_video === true
    if (!url) {
      await product.merge({aparatUrl: null}).save()
      return response.ok(product)
    }
    await product.merge({aparatUrl: url}).save()
    if (deleteVideo && product.video) {
      await this.removeFile(product.video)
      await product.merge({video: null, videoName: null, videoSize: null}).save()
    }
    return response.ok(product)
  }

  private async upload(file: any, directory: string) {
    const name = Date.now() + '-' + Math.random().toString(36).slice(2, 10) + '.' + file.extname
    await file.moveToDisk(directory, {name})
    return '/' + directory + '/' + name
  }

  private async removeFile(path: string | null) {
    if (!path) return
    await Drive.delete(path)
  }

}
