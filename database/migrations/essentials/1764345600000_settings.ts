import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class Settings extends BaseSchema {
  protected tableName = 'settings'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('key').notNullable().unique()
      table.string('value')
      table.timestamp('created_at', {useTz: true})
      table.timestamp('updated_at', {useTz: true})
    })

    this.defer(async (db) => {
      const date = new Date()
      await db.table(this.tableName).multiInsert([
        {key: 'checkout_method', value: 'bank', created_at: date, updated_at: date},
        {key: 'invoice_pay_hours', value: '24', created_at: date, updated_at: date},
      ])
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
