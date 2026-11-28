import axios from 'axios'

export default class SMS {

  private static API_KEY: string = "jMbnQaOcrj9TJmNQCL8hi66ASVmR7dh1oQnLxuc5f5WoUO48"

  /** شماره های اطلاع رسانی سفارش برای مدیران (قالب 75724) */
  public static admins: string[] = ["09904283848"]

  private static async template(number: string, templateId: number, parameters: { name: string, value: string }[]) {
    const config = {
      method: 'post',
      url: 'https://api.sms.ir/v1/send/verify',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/plain',
        'x-api-key': this.API_KEY
      },
      data: JSON.stringify({
        "mobile": number,
        "templateId": templateId,
        "parameters": parameters,
      })
    };
    await axios(config).catch(err => console.log(err))
  }

  public static async verify(number: string, token: string) {
    await this.template(number, 75722, [{name: "token", value: token}])
  }

  public static async cancel(number: string, order: string) {
    await this.template(number, 75723, [{name: "order", value: order}])
  }

  public static async progress(number: string, order: string) {
    await this.template(number, 75724, [{name: "order", value: order}])
  }

  public static async send(number: string, order: string, date: string) {
    await this.template(number, 75725, [{name: "date", value: date}, {name: "order", value: order}])
  }

  /** سفارش جدید / پرداخت سفارش برای مدیران */
  public static async adminsOrder(order: string) {
    await Promise.all(this.admins.map(async number => await this.progress(number, order)))
  }

  /** 62267 : فاکتور خرید برای شما صادر شد , #TIME# زمان برای پرداخت , لینک wallexy.ir/#URL# */
  public static async factor(number: string, time: string, url: string) {
    await this.template(number, 62267, [{name: "TIME", value: time}, {name: "URL", value: url}])
  }

  /** 62266 : سفارش کد #ORDER# به زودی ارسال خواهد شد */
  public static async dispatched(number: string, order: string) {
    await this.template(number, 62266, [{name: "ORDER", value: order}])
  }
}
