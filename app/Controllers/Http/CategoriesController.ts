import {HttpContextContract} from "@ioc:Adonis/Core/HttpContext";
import Validation from "App/Helpers/Validation";
import Message from "App/Helpers/Message";
import Category from "App/Models/Category";
import Product from "App/Models/Product";
import Shared from "App/Helpers/Shared";
import FileSystem from "App/Helpers/FileSystem";
import Drive from "@ioc:Adonis/Core/Drive";


export default class CategoriesController {

  public async index({response}: HttpContextContract) {
    const categories = await Category.query().preload("children").where("parent_id", 0)
    return response.ok(categories);
  }

  public async store({request, response}: HttpContextContract) {
    const payload = await request.validate({
      schema: Validation.category(),
      messages: Message.getMessage(),
    });
    const category = await Category.create(payload);
    return response.created(category);
  }

  public async show({request, response}: HttpContextContract) {
    return response.ok(await Shared.category(request, "id"));
  }

  public async slug({request, inertia}: HttpContextContract) {
    const category = await Shared.category(request, "slug")
    return inertia.render('category/show', {category});
  }

  public async update({request, response}: HttpContextContract) {
    const payload = await request.validate({
      schema: Validation.category(),
      messages: Message.getMessage(),
    });
    const category = await Category.findOrFail(request.param("id"));
    const changed = category.parentId !== payload.parent_id
    await category.merge(payload).save();
    if (changed) {
      const products = await Product.query().where('category_id', category.id)
      const ids = await Shared.parents(category.id)
      await Promise.all(products.map(async product => await product.related('categories').sync(ids)))
    }
    return response.created(category);
  }

  public async destroy({request, response}: HttpContextContract) {
    const category = await Category.findOrFail(request.param("id"));
    await category.loadCount('children').loadCount('products')
    if (category.$extras.products_count > 0) return response.forbidden('این دسته بندی دارای محصول میباشد')
    if (category.$extras.children_count > 0) return response.forbidden('این دسته بندی دسته بندی ها زیر مجموعه دارد')
    await this.removeFile(category.video)
    await this.removeFile(category.document)
    await category.delete();
    return response.ok({id: category.id});
  }

  public async photo({request, response}: HttpContextContract) {
    const photo = request.file('photo')
    const category = await Category.findOrFail(request.param('category'))
    if (!photo) return response.internalServerError()
    await photo.moveToDisk('categories/' + FileSystem.getDate())
    await category.merge({photo: '/categories/' + FileSystem.getDate() + '/' + photo.fileName}).save()
    return response.ok(true)
  }

  public async video({request, response}: HttpContextContract) {
    const category = await Category.findOrFail(request.param('category'))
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
    const old = category.video
    const path = await this.upload(video, 'categories/media/' + FileSystem.getDate())
    await category.merge({
      video: path,
      videoName: video.clientName,
      videoSize: video.size,
      aparatUrl: null,
    }).save()
    await this.removeFile(old)
    return response.ok(category)
  }

  public async destroyVideo({request, response}: HttpContextContract) {
    const category = await Category.findOrFail(request.param('category'))
    await this.removeFile(category.video)
    await category.merge({video: null, videoName: null, videoSize: null}).save()
    return response.ok(category)
  }

  public async document({request, response}: HttpContextContract) {
    const category = await Category.findOrFail(request.param('category'))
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
    const old = category.document
    const path = await this.upload(document, 'categories/media/' + FileSystem.getDate())
    await category.merge({
      document: path,
      documentName: document.clientName,
      documentSize: document.size,
      documentType: document.extname || null,
    }).save()
    await this.removeFile(old)
    return response.ok(category)
  }

  public async destroyDocument({request, response}: HttpContextContract) {
    const category = await Category.findOrFail(request.param('category'))
    await this.removeFile(category.document)
    await category.merge({
      document: null,
      documentName: null,
      documentSize: null,
      documentType: null,
    }).save()
    return response.ok(category)
  }

  public async aparatUrl({request, response}: HttpContextContract) {
    const category = await Category.findOrFail(request.param('category'))
    const body = request.body()
    const url = body.aparat_url
    const deleteVideo = body.delete_video === true
    if (!url) {
      await category.merge({aparatUrl: null}).save()
      return response.ok(category)
    }
    await category.merge({aparatUrl: url}).save()
    if (deleteVideo && category.video) {
      await this.removeFile(category.video)
      await category.merge({video: null, videoName: null, videoSize: null}).save()
    }
    return response.ok(category)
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
