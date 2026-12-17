import {BaseModel, BelongsTo, belongsTo, column, computed, HasMany, hasMany, ManyToMany, manyToMany} from '@ioc:Adonis/Lucid/Orm'
import Product from "App/Models/Product";

export default class Category extends BaseModel {

  public serializeExtras = true

  @column({isPrimary: true})
  public id: number

  @column()
  public parentId: number

  @column()
  public name: string

  @column()
  public photo: string

  @column()
  public price: string

  @column({serializeAs: null})
  public video: string | null

  @column({serializeAs: 'aparat_url'})
  public aparatUrl: string | null

  @column()
  public videoName: string | null

  @column()
  public videoSize: number | null

  @column({serializeAs: null})
  public document: string | null

  @column()
  public documentName: string | null

  @column()
  public documentSize: number | null

  @column()
  public documentType: string | null

  @computed({serializeAs: 'video'})
  public get videoUrl() {
    return this.video ? 'https://static.wallexy.ir' + this.video : null
  }

  @computed({serializeAs: 'document'})
  public get documentUrl() {
    return this.document ? 'https://static.wallexy.ir' + this.document : null
  }

  @column({
    prepare: (value: Array<any>) => JSON.stringify(value),
    consume: (value: string) => JSON.parse(value),
  })
  public filters: Array<any>

  @belongsTo(() => Category, {
    foreignKey: 'parentId',
    onQuery(query) {
      query.preload('parent')
    }
  })
  public parent: BelongsTo<typeof Category>

  @hasMany(() => Category, {
    foreignKey: 'parentId',
    onQuery(query) {
      query.preload('children')
    }
  })
  public children: HasMany<typeof Category>

  @hasMany(() => Category)
  public child: HasMany<typeof Category>

  @manyToMany(() => Product)
  public products: ManyToMany<typeof Product>

}
