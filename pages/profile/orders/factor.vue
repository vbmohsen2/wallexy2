<template>
  <container class="print:hidden">
    <row class="py-3">
      <btn class="bg-neutral-900 text-white rounded-xl" onclick="window.history.back()">بازگشت</btn>
      <space/>
      <btn class="bg-neutral-900 text-white rounded-xl" @click="$inertia.visit('/')">صفحه اصلی</btn>
      <space/>
      <btn class="bg-neutral-900 text-white rounded-xl" @click="print">چاپ فاکتور</btn>
    </row>
  </container>
  <container v-if="pending" class="print:hidden">
    <card class="p-4 mb-2" :class="expired ? 'bg-rose-50' : 'bg-amber-50'">
      <row class="items-center">
        <div>
          <p class="mb-1 font-bold" v-text="expired ? 'مهلت پرداخت این فاکتور به پایان رسیده است' : 'فاکتور شما صادر شد , در انتظار پرداخت'"></p>
          <p v-if="!expired" class="mb-0 text-sm">
            تا {{ left }} دقیقه فرصت دارید فاکتور را پرداخت کنید , در صورت عدم پرداخت سفارش لغو خواهد شد.
          </p>
          <p v-else class="mb-0 text-sm">برای صدور مجدد فاکتور با پشتیبانی والکسی تماس بگیرید.</p>
        </div>
        <space/>
        <btn v-if="!expired" class="bg-neutral-900 text-white rounded-full px-5 py-2.5" @click.native="pay">پرداخت فاکتور</btn>
      </row>
    </card>
  </container>
  <div class="border border-neutral-800" style="max-width: 1000px;margin: auto;direction: rtl">
    <row class="w-full p-3 border-b border-b-neutral-800">
      <w><span> فروشنده : فروشگاه اینترنتی والکسی</span></w>
      <w class="text-end"><span v-text="status"></span></w>
    </row>
    <row class="w-full p-3">
      <w sm="1/2"><span>صورتحساب آقای / خانم : {{ order.user.first_name + ' ' + order.user.last_name }}</span></w>
      <w sm="1/2"><span class="text-end block"> {{ new Date().toLocaleDateString('fa') }}</span></w>
    </row>
    <row class="w-full p-3 pt-0">
      <w sm="1/2"><span>تلفن : {{ order.user.number }}</span></w>
      <w sm="1/2"><span class="text-end block">شماره فاکتور : {{ getNumber(order.id) }}</span></w>
    </row>
    <row v-if="order.invoice_at" class="w-full p-3 pt-0">
      <w sm="1/2"><span>تاریخ صدور فاکتور : {{ new Date(order.invoice_at).toLocaleDateString('fa') }}</span></w>
      <w sm="1/2"><span v-if="order.invoice_due" class="text-end block">مهلت پرداخت تا : {{ new Date(order.invoice_due).toLocaleDateString('fa' , {month : 'long' , day : '2-digit' , hour : '2-digit' , minute : '2-digit'}) }}</span></w>
    </row>
    <row class="w-full p-3 pt-0 border-b border-b-neutral-800">
      <w><span>آدرس : {{ address }}</span></w>
    </row>
    <row class="w-full border-b border-b-neutral-800">
      <w all="1/12" class="border-l p-2 border-neutral-800">ردیف</w>
      <w all="6/12" class="border-l p-2 border-neutral-800">شرح کالا</w>
      <w all="1/12" class="border-l p-2 border-neutral-800">تعداد</w>
      <w all="2/12" class="border-l p-2 border-neutral-800">مبلغ واحد تومان</w>
      <w all="2/12" class="p-2">مبلغ کل تومان</w>
    </row>
    <row v-for="(product , index) in order.bags" class="w-full border-b border-b-neutral-800" :class="off(product) ? 'bg-neutral-100' : ''">
      <w all="1/12" class="border-l p-2 border-neutral-800"><span v-text="getNumber(index + 1)"></span></w>
      <w all="6/12" class="border-l p-2 border-neutral-800">
        <span v-text="product.name"></span>
        <span v-if="product.model !== 'single'" v-text="' / ' + product.model"></span>
        <span v-if="size(product)" v-text="' / ' + size(product)"></span>
        <span v-if="off(product)" class="font-bold text-rose-600"> / ناموجود</span>
      </w>
      <w all="1/12" class="border-l p-2 border-neutral-800">
        <span v-text="getNumber(product.count) + ' ' + product.type"></span>
        <span v-if="trimmed(product)" class="block text-xs" v-text="'از ' + getNumber(product.requested) + ' تعداد سفارش شما'"></span>
      </w>
      <w all="2/12" class="border-l p-2 border-neutral-800">
        <span v-if="off(product)">—</span>
        <span v-else v-text="getPrice(Math.round(unit(product)))"></span>
      </w>
      <w all="2/12" class="p-2">
        <span v-if="off(product)" class="font-bold text-rose-600">ناموجود</span>
        <span v-else v-text="getPrice(Math.round(line(product)))"></span>
      </w>
    </row>
    <row v-if="unavailable > 0" class="w-full px-3 pt-2">
      <w><span class="text-xs text-rose-600" v-text="getNumber(unavailable) + ' ردیف ناموجود , مبلغ آن‌ها در فاکتور نیست'"></span></w>
    </row>
    <row class="w-full p-3">
      <w sm="1/2"><span>مبلغ کل فاکتور</span></w>
      <w sm="1/2"><span class="text-end block" v-text="getPrice(total) + ' تومان'"></span></w>
    </row>
    <row v-if="percent > 0" class="w-full px-3 pb-3">
      <w sm="1/2"><span>تخفیف</span></w>
      <w sm="1/2"><span class="text-end block" v-text="getPrice(percent) + ' تومان'"></span></w>
    </row>
    <row class="w-full px-3 pb-3">
      <w><span class="text-xs">هزینه ارسال : پس کرایه باربری</span></w>
    </row>
  </div>
  <xdialog v-model="dialog">
    <div class="flex justify-center align-center p-6 bg-white rounded-xl">
      <icon :name="icons.bank" class="animate-bounce"/>
      <span class="pr-2">در حال انتقال به درگاه</span>
    </div>
  </xdialog>
  <inertia-head>
    <title>{{'فاکتور شماره ' + getNumber(order.id)}}</title>
  </inertia-head>
</template>
<script>
import Printer from '@/layout/printer'
import {mdiBankOutline} from '@mdi/js';
import {submitToGateway} from '@/js/gateway';

export default {
  props: {
    order: Object,
  },
  layout: Printer,
  data() {
    return {
      dialog: false,
      icons: {
        bank: mdiBankOutline
      }
    }
  },
  methods: {
    print() {
      window.print()
    },
    unit(bag) {
      return parseInt(bag.price) * (1 - (parseInt(bag.percent) || 0) / 100)
    },
    line(bag) {
      if (bag.width && bag.height && bag.width > 0 && bag.height > 0) return this.unit(bag) * bag.count * (bag.width / 100 * bag.height / 100)
      return this.unit(bag) * bag.count
    },
    size(bag) {
      if (!bag.width || !bag.height || bag.width < 1 || bag.height < 1) return ''
      return this.getNumber(bag.width / 100) + ' در ' + this.getNumber(bag.height / 100) + ' متر'
    },
    off(bag) {
      return parseInt(bag.available) === 0
    },
    trimmed(bag) {
      return !this.off(bag) && bag.requested && parseInt(bag.requested) !== parseInt(bag.count)
    },
    async pay() {
      if (this.dialog) return
      this.dialog = true
      this.axios.post('/pay/factor', {id: this.order.id}).then(res => {
        submitToGateway(res.data, this.order.user.number)
      }).catch(err => {
        this.dialog = false
        const message = err.response && err.response.status === 422 ? err.response.data : 'مشکلی پیش آمده است, ما در حال رفع مشکل هستیم, لطفا صبور باشید .'
        this.$store.dispatch('alerts/update', {message: message, type: 'warning'})
      })
    },
  },
  computed: {
    information() {
      return this.order.user.information
    },
    pending() {
      // فاکتور در انتظار پرداخت یا فاکتوری که پرداختش ناموفق مانده
      return this.order.state === 7 || (this.order.state === 2 && this.order.method === 2)
    },
    expired() {
      return this.pending && this.order.invoice_due && new Date(this.order.invoice_due) < new Date()
    },
    left() {
      if (!this.order.invoice_due) return 0
      return this.getNumber(Math.max(Math.ceil((new Date(this.order.invoice_due) - Date.now()) / (1000 * 60)), 0))
    },
    status() {
      return this.getState(this.order.state)
    },
    address() {
      return this.information.province + ' ' + this.information.city + ' ' + this.information.address
    },
    brut() {
      let price = 0
      this.order.bags.filter(bag => !this.off(bag)).map(bag => price += parseInt(bag.price) * bag.count)
      return Math.round(price)
    },
    unavailable() {
      return this.order.bags.filter(bag => this.off(bag)).length
    },
    percent() {
      return Math.max(this.brut - this.total, 0)
    },
    total() {
      if (this.order.total) return parseInt(this.order.total)
      let price = 0
      this.order.bags.filter(bag => !this.off(bag)).map(bag => price += this.line(bag))
      return Math.round(price)
    }
  }
}
</script>
