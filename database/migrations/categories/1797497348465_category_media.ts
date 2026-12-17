import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class CategoryMedia extends BaseSchema {
  protected tableName = 'categories'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('video')
      table.string('video_name')
      table.integer('video_size')
      table.string('document')
      table.string('document_name')
      table.integer('document_size')
      table.string('document_type')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('video')
      table.dropColumn('video_name')
      table.dropColumn('video_size')
      table.dropColumn('document')
      table.dropColumn('document_name')
      table.dropColumn('document_size')
      table.dropColumn('document_type')
    })
  }
}
