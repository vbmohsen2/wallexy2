import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class CategoryVideoUrl extends BaseSchema {
  protected tableName = 'categories'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('aparat_url').nullable()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('aparat_url')
    })
  }
}