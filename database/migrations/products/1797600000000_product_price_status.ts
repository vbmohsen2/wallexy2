import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class ProductPriceStatus extends BaseSchema {
  protected tableName = 'products'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // price = قیمت , inquiry = استعلام تلفنی , discontinued = عدم تولید , unavailable = ناموجود
      table.string('price_status').notNullable().defaultTo('price')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('price_status')
    })
  }
}
