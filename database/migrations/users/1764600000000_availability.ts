import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class Availability extends BaseSchema {
  protected tableName = 'bags'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // ۱ = موجود , ۰ = ردیفی که کارشناس هنگام صدور فاکتور ناموجود اعلام کرده است
      table.tinyint('available', 1).notNullable().defaultTo(1)
      // تعدادی که مشتری انتخاب کرده بود , فقط وقتی ادمین تعداد را کم کرده است پر می‌شود
      table.integer('requested').nullable()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('available')
      table.dropColumn('requested')
    })
  }
}
