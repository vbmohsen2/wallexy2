import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class GalleryPhotos extends BaseSchema {
  protected tableName = 'gallery_photos'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('product_id', 10).unsigned().references('products.id').onDelete('CASCADE')
      table.string('path')
      table.string('orginal')
      table.string('small')
      table.string('normal')
      table.string('large')
      table.string('name').notNullable().defaultTo('')
      table.string('alt').notNullable().defaultTo('')
      table.integer('sort_order').notNullable().defaultTo(0)
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
