import {DateTime} from 'luxon'
import {BaseModel, column} from '@ioc:Adonis/Lucid/Orm'

export default class Setting extends BaseModel {
  public static readonly CHECKOUT: string = 'checkout_method'
  public static readonly HOURS: string = 'invoice_pay_hours'

  private static cache: Map<string, { value: string, time: number }> = new Map()
  private static readonly TTL: number = 60000

  @column({isPrimary: true})
  public id: number

  @column()
  public key: string

  @column()
  public value: string

  @column.dateTime({autoCreate: true})
  public createdAt: DateTime

  @column.dateTime({autoCreate: true, autoUpdate: true})
  public updatedAt: DateTime

  public static async value(key: string, fallback: string = ''): Promise<string> {
    const cached = this.cache.get(key)
    if (cached && Date.now() < cached.time + this.TTL) return cached.value
    let value = fallback
    try {
      const setting = await Setting.findBy('key', key)
      if (setting && setting.value !== null) value = setting.value
    } catch (error) {
      // جدول settings هنوز ساخته نشده (مایگریشن اجرا نشده) , سایت نباید از کار بیفتد
      value = fallback
    }
    this.cache.set(key, {value, time: Date.now()})
    return value
  }

  public static async put(key: string, value: string) {
    const setting = await Setting.findBy('key', key)
    if (setting) await setting.merge({value}).save()
    else await Setting.create({key, value})
    this.cache.set(key, {value, time: Date.now()})
  }

  /** 'bank' : پرداخت آنی در درگاه | 'invoice' : صدور فاکتور توسط کارشناس فروش */
  public static async method(): Promise<string> {
    const value = await this.value(this.CHECKOUT, 'bank')
    return value === 'invoice' ? 'invoice' : 'bank'
  }

  public static async hours(): Promise<number> {
    const hours = parseInt(await this.value(this.HOURS, '24'))
    return isNaN(hours) || hours < 1 ? 24 : hours
  }

  /** '۲۴ ساعت' | '۲ روز' برای پارامتر #TIME# پیامک */
  public static async time(): Promise<string> {
    const hours = await this.hours()
    if (hours % 24 === 0 && hours >= 48) return this.digits((hours / 24).toString()) + ' روز'
    return this.digits(hours.toString()) + ' ساعت'
  }

  public static async checkout() {
    return {method: await this.method(), hours: await this.hours()}
  }

  private static digits(value: string): string {
    const numbers = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
    return value.replace(/\d/g, x => numbers[parseInt(x)])
  }
}
