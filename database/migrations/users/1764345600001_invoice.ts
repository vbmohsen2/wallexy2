import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class InvoiceOrders extends BaseSchema {
  protected tableName = 'orders'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.tinyint('method', 1).defaultTo(1)
      table.string('total').nullable()
      table.timestamp('invoice_at', {useTz: true}).nullable()
      table.timestamp('invoice_due', {useTz: true}).nullable()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('method')
      table.dropColumn('total')
      table.dropColumn('invoice_at')
      table.dropColumn('invoice_due')
    })
  }
}
