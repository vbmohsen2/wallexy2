import BaseSchema from '@ioc:Adonis/Lucid/Schema'

/**
 * قبل از اصلاح منطق پرداخت، تایید یک تراکنش وضعیت همه ردیف‌های عادی سفارش را
 * «موفق» می‌کرد و تلاش‌های ناموفق قبلی هم موفق نمایش داده می‌شدند.
 * این مهاجرت فقط ردیف متناظر با تراکنش تاییدشده را موفق نگه می‌دارد.
 */
export default class FixBankStatus extends BaseSchema {
  public async up() {
    this.defer(async (db) => {
      const normalBanks = await db
        .from('banks')
        .where('mode', 'normal')
        .orderBy('created_at', 'asc')

      const groups: Record<number, any[]> = {}
      for (const bank of normalBanks) {
        if (!groups[bank.order_id]) groups[bank.order_id] = []
        groups[bank.order_id].push(bank)
      }

      for (const orderId of Object.keys(groups)) {
        const normals = groups[Number(orderId)]

        // فقط سفارش‌هایی که بیش از یک تلاش پرداخت دارند و همه اشتباها موفق شده‌اند
        if (normals.length < 2) continue
        if (!normals.every(bank => String(bank.status) === '1')) continue

        const success = await db
          .from('banks')
          .where({order_id: Number(orderId), mode: 'advance', status: '1'})
          .whereIn('type', ['تایید', 'استعلام'])
          .orderBy('created_at', 'asc')
          .first()

        if (!success) continue

        // ردیف عادی متناظر، آخرین تلاش قبل از تراکنش تاییدشده است
        const target = [...normals]
          .reverse()
          .find(bank => new Date(bank.created_at) <= new Date(success.created_at))

        if (!target) continue

        await db
          .from('banks')
          .where({order_id: Number(orderId), mode: 'normal'})
          .where('id', '!=', target.id)
          .update({status: '0'})

        await db.from('banks').where({id: target.id}).update({status: '1'})
      }
    })
  }

  public async down() {
    // اصلاح داده‌ای قابل بازگشت نیست
  }
}
