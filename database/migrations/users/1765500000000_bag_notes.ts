import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class BagNotes extends BaseSchema {
  protected tableName = 'bags'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // پیam that the customer writes for each item, is passed along when issuing the invoice
      table.text('note').nullable()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('note')
    })
  }
}
