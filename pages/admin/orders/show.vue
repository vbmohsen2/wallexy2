<template>
  <sidebar>
    <row class="bg-neutral-200 rounded-xl shadow-lg py-4 p-3 mb-4">
      <w>
        <row class="mb-2.5">
          <icon :name="icons.shape" size="20"/>
          <span class="pr-1" v-text="'کد سفارش ' + getNumber(order.id)"></span>
        </row>
        <row class="mb-2.5">
          <icon :name="icons.money" size="20"/>
          <span class="pr-1" v-text="getOrderPrice(order)"></span>
        </row>
        <row class="mb-2.5">
          <icon :name="icons.account" size="20"/>
          <span class="pr-1" v-text="(order.user.first_name + ' ' + order.user.last_name)"></span>
        </row>
        <row class="mb-2.5">
          <icon :name="icons.phone" size="20"/>
          <span class="pr-1" v-text="getNumber(order.user.number)"></span>
        </row>
        <row class="mb-2.5">
          <icon :name="getStateIcon(order.state)" size="20"/>
          <span class="pr-1" v-text="getState(order.state)"></span>
        </row>
        <row class="mb-2.5">
          <icon :name="icons.date" size="20"/>
          <span class="pr-1" v-text="new Date(order.created_at).toLocaleDateString('fa')"></span>
        </row>
        <a v-if="order.tracking && order.tracking.length > 0" :href="'https://tracking.post.ir/?id=' + order.tracking" title="رهگیری پستی">
          <row class="mb-2.5">
            <icon :name="icons.tracking" size="20"/>
            <span class="pr-1" v-text="getNumber(order.tracking)"></span>
          </row>
        </a>
        <row v-if="order.days" class="mb-2.5">
          <icon :name="icons.delivery" size="20"/>
          <span class="pr-1"
                v-text="'زمان تقریبی تحویل ' + new Date(new Date().setDate(new Date(order.paid_at).getDate() + parseInt(order.days)))
                .toLocaleDateString('fa' , {month : 'long' ,year : 'numeric' , day:'2-digit' , weekday :'long'})
                .replace(',' , '').split(' ').reverse().join(' ')"></span>
        </row>
        <row nowrap>
          <icon :name="icons.map" size="20"/>
          <span class="pr-1" v-text="getNumber(order.address)"></span>
        </row>
      </w>
    </row>
    <div class="mb-4 -mx-2 rounded-xl">
      <row>
        <w class="px-2" lg="1/3" md="1/2">
          <input v-model="daysModel" class="input" placeholder="زمان تحویل">
        </w>
        <w class="px-2 mt-3 md:mt-0" lg="1/3" md="1/2">
          <input v-model="trackingModel" class="input" placeholder="کد رهگیری">
        </w>
        <w class="px-2 mt-3 lg:mt-0" lg="1/3">
          <xmenu v-model="stateMenu" close-on-click full>
            <template #active="{active}">
              <div class="w-full cursor-pointer border border-neutral-200 h-full rounded-sm py-3 special relative" @click="active">
                <span class="pr-3 block" v-text="getState(order.state)"></span>
                <icon :class="{'rotate-180' : stateMenu}" :name="icons.menu" class="absolute left-3 top-3 transition transform" size="20"></icon>
              </div>
            </template>
            <div class="bg-white shadow-x transform -translate-y-1">
              <ul>
                <li class="option-item" @click="updateOrder(0)" v-text="getState(0)"></li>
                <li class="option-item" @click="updateOrder(3)" v-text="getState(3)"></li>
                <li class="option-item" @click="updateOrder(4)" v-text="getState(4)"></li>
                <li class="option-item" @click="updateOrder(5)" v-text="getState(5)"></li>
              </ul>
            </div>
          </xmenu>
        </w>
      </row>
    </div>
    <card v-if="order.state === 6" class="mb-4 p-4 bg-amber-50 border border-amber-200">
      <row class="items-center">
        <icon :name="icons.clock" size="22" class="text-amber-600"/>
        <div class="pr-2">
          <p class="mb-1 font-bold">این سفارش در انتظار صدور فاکتور است</p>
          <p class="mb-0 text-xs text-neutral-600">
            قیمت و تخفیف هر ردیف را بررسی و نهایی کنید. با صدور فاکتور , قیمت مدل در سایت هم بروزرسانی می‌شود ,
            مبلغ فاکتور قفل می‌شود و پیامک صدور فاکتور برای مشتری ارسال خواهد شد.
          </p>
        </div>
      </row>
    </card>
    <card v-if="order.state === 7" class="mb-4 p-4 bg-emerald-50 border border-emerald-200">
      <row class="items-center flex-wrap">
        <div>
          <p class="mb-1 font-bold">فاکتور صادر شده است</p>
          <p class="mb-0 text-sm"
             v-text="'مبلغ ' + getPrice(order.total) + ' تومان , مهلت پرداخت تا ' + new Date(order.invoice_due).toLocaleDateString('fa' , {month : 'long' , day : '2-digit' , hour : '2-digit' , minute : '2-digit'})"></p>
        </div>
        <space/>
        <btn class="bg-neutral-900 text-white rounded-full px-4 py-2" @click.native="resend">ارسال مجدد پیامک فاکتور</btn>
      </row>
    </card>
    <div v-for="bag in order.bags" :key="bag.id" class="bg-neutral-200 shadow-lg mt-4 rounded-xl overflow-hidden">
      <inertia-link :href="'/product/' + bag.pid + '/' + bag.name.toString().replace(/\s/g  , '-')" :title="bag.name">
        <row class="mx-0 pl-7">
          <w all="1/3" class="p-2 sm:p-0 " md="1/4" sm="1/3" xl="1/6">
            <img :alt="bag.name" :src="bag.photo" class="bag-photo"/>
          </w>
          <w all="2/3" class="p-2.5 " md="3/4" sm="2/3" xl="5/6">
            <row class="py-1" nowrap>
              <icon :name="icons.product" size="18"></icon>
              <span class="pr-1">{{ getNumber(bag.name) }}</span>
            </row>
            <row v-if="bag.model !== 'single'" class="py-1">
              <icon :name="icons.model" size="18"></icon>
              <span class="pr-1">{{ getNumber(bag.model) }}</span>
            </row>
            <row v-if="bag.percent > 0" class="py-1">
              <icon :name="icons.money" color="red" size="18"></icon>
              <del> {{ getPriceX(bag) }} تومان</del>
            </row>
            <row class="py-1">
              <icon :class="{'text-neutral-500' : bag.percent > 0}" :name="icons.money" size="18"></icon>
              <span class="pr-1"> {{ getReal(bag) }} تومان</span>
            </row>
            <row v-if="bag.percent > 0" class="py-1">
              <icon :name="icons.percent" size="18"></icon>
              <span class="pr-1">{{ getNumber(bag.percent) }} درصد تخفیف</span>
            </row>
            <row class="py-1">
              <icon :name="icons.basket" size="18"></icon>
              <span v-if="bag.count > 0" class="pr-1"> {{ getNumber(bag.count) + ' ' + bag.type }}</span>
              <span v-if="bag.width && bag.height && bag.width > 0 && bag.height > 0" class="pr-1" v-text="getDimension(bag.width)"></span>
              <span v-if="bag.width && bag.height && bag.width > 0 && bag.height > 0">در</span>
              <span v-if="bag.width && bag.height && bag.width > 0 && bag.height > 0" v-text="getDimension(bag.height)"></span>
            </row>
            <row v-if="bag.available === 0" class="py-1">
              <icon :name="icons.error" class="text-rose-600" size="18"></icon>
              <span class="pr-1 text-rose-600">ناموجود , مبلغ این ردیف در فاکتور نیست</span>
            </row>
            <row v-else-if="bag.requested && bag.requested !== bag.count" class="py-1">
              <icon :name="icons.basketFill" size="18"></icon>
              <span class="pr-1" v-text="'تعداد فاکتور ' + getNumber(bag.count) + ' از ' + getNumber(bag.requested) + ' تعداد سفارش مشتری'"></span>
            </row>
            <row v-if="bag.note" class="py-1">
              <div class="w-full bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <div class="flex items-center text-xs font-semibold text-amber-700 mb-1">
                  <icon :name="icons.note" size="14"/>
                  <span class="pr-1">یاداشت مشتری</span>
                </div>
                <p class="mb-0 text-sm leading-6 whitespace-pre-wrap break-words text-neutral-800" v-text="bag.note"></p>
              </div>
            </row>
          </w>
        </row>
      </inertia-link>
      <row v-if="order.state === 6 && factor[bag.id]" class="mx-0 px-4 py-3 border-t border-neutral-200 bg-white">
        <w sm="4/12" class="pl-2">
          <label class="text-xs text-neutral-500">قیمت هر عدد (تومان)</label>
          <input v-model="factor[bag.id].price" :disabled="factor[bag.id].out" class="input mt-1" dir="ltr" placeholder="قیمت">
        </w>
        <w sm="2/12" class="pl-2">
          <label class="text-xs text-neutral-500">تخفیف (درصد)</label>
          <input v-model="factor[bag.id].percent" :disabled="factor[bag.id].out" class="input mt-1" dir="ltr" placeholder="0">
        </w>
        <w sm="2/12" class="pl-2">
          <label class="text-xs text-neutral-500">تعداد</label>
          <input v-model="factor[bag.id].count" :disabled="factor[bag.id].out" class="input mt-1" dir="ltr" placeholder="0">
        </w>
        <w sm="4/12" class="pt-4">
          <p v-if="factor[bag.id].out" class="mb-0 font-bold text-rose-600">ناموجود , در فاکتور نیست</p>
          <p v-else class="mb-0 font-bold" v-text="getPrice(Math.round(line(bag))) + ' تومان'"></p>
          <p v-if="!factor[bag.id].out && changed(bag)" class="mb-0 text-xs text-neutral-500"
             v-text="'تعداد سفارش مشتری : ' + getNumber(bag.requested ? bag.requested : bag.count)"></p>
        </w>
        <w all="1/1" class="pt-2">
          <checkbox v-model="factor[bag.id].out" label="این کالا ناموجود است"/>
        </w>
      </row>
    </div>
    <card v-if="order.state === 6" class="mt-4 p-4">
      <row class="items-center flex-wrap">
        <div>
          <span>مبلغ نهایی فاکتور :</span>
          <span class="pr-1 font-bold text-lg" v-text="getPrice(Math.round(invoice)) + ' تومان'"></span>
          <p v-if="unavailable > 0" class="mb-0 mt-1 text-xs text-rose-600"
             v-text="getNumber(unavailable) + ' ردیف ناموجود است و در مبلغ بالا حساب نشده , در فاکتور هم با برچسب ناموجود می‌آید'"></p>
        </div>
        <space/>
        <btn class="bg-emerald-600 text-white rounded-full px-5 py-2.5" @click.native="confirm = true">صدور فاکتور و ارسال پیامک</btn>
      </row>
    </card>
    <card v-for="bank in order.banks" :key="bank.id" class="mt-4 p-3">
      <row class="mb-0 ">
        <icon :name="icons.bank" inline size="20"></icon>
        <span class="pr-1" v-text="'درخواست ' + bank.type"></span>
      </row>
      <row class="mb-0 pt-2">
        <icon :class="Number(bank.status) === 0 ? 'text-rose-600' : 'text-green-600'" :name="icons.server" inline size="20"></icon>
        <span class="pr-1">وضعیت درخواست</span>
        <span class="pr-1" v-text="Number(bank.status) === 0 ? ' ناموفق ' : ' موفق '"></span>
      </row>
      <row class="mb-0 pt-2">
        <icon :class="bank.response === 0 ? 'text-green-600' : 'text-rose-600'" :name="icons.response" inline size="20"></icon>
        <span class="pr-1">کد پاسخ درخواست</span>
        <span class="pr-1" v-text="bank.response"></span>
      </row>
      <row v-if="bank.sale" class="mb-0 pt-2">
        <icon :name="icons.sale" inline size="20"></icon>
        <span class="pr-1">کد سفارش</span>
        <span class="pr-1" v-text="getNumber(bank.sale)"></span>
      </row>
      <row v-if="bank.reference" class="mb-0 pt-2">
        <icon :name="icons.reference" inline size="20"></icon>
        <span class="pr-1">کد ارجاع</span>
        <span class="pr-1" v-text="getNumber(bank.reference)"></span>
      </row>
      <row v-if="bank.card" class="mb-0 pt-2">
        <icon :name="icons.card" inline size="20"></icon>
        <span class="pr-1" v-text="bank.card"></span>
      </row>
      <row class="mb-0 pt-2">
        <icon :name="icons.money" inline size="20"></icon>
        <span class="pr-1" v-text="getPrice(bank.amount) + ' تومان'"></span>
      </row>
      <row v-if="bank.final" class="mb-0 pt-2">
        <icon :name="icons.final" inline size="20"></icon>
        <span class="pr-1" v-text="getPrice(bank.final / 10) + ' تومان'"></span>
      </row>
      <row class="mb-0 pt-2">
        <icon :name="icons.date" inline size="20"></icon>
        <span class="pr-1"
              v-text="new Date(bank.created_at).toLocaleDateString('fa' , {year :'numeric' , month : '2-digit' , day : '2-digit' , hour:'2-digit' , minute : '2-digit'})"></span>
      </row>
      <row v-if="bank.message" class="mb-0 pt-2">
        <icon :name="icons.message" inline size="20"></icon>
        <span class="pr-1" v-text="bank.message"></span>
      </row>
      <row v-if="bank.pan" class="mb-0 pt-2" nowrap>
        <icon :name="icons.pan" inline size="20"></icon>
        <span class="pr-1 overflow-hidden" v-text="bank.pan"></span>
      </row>
    </card>
    <xdialog v-model="confirm">
      <div class="p-6 bg-white rounded-xl" style="max-width: 440px;margin: auto">
        <p class="mb-2 font-bold" v-text="'صدور فاکتور سفارش ' + getNumber(order.id)"></p>
        <p class="mb-4 text-sm text-neutral-600">
          مبلغ {{ getPrice(Math.round(invoice)) }} تومان در فاکتور قفل می‌شود , قیمت مدل‌ها در سایت بروزرسانی خواهد شد و
          پیامک فاکتور برای مشتری ارسال می‌شود.
        </p>
        <p v-if="unavailable > 0" class="mb-4 text-sm text-rose-600">
          {{ getNumber(unavailable) }} ردیف ناموجود علامت زده شده است , مبلغ آن‌ها در فاکتور نیست ولی ردیفشان در فاکتور چاپی با برچسب ناموجود دیده می‌شود.
        </p>
        <row class="mx-0">
          <btn class="bg-neutral-200 rounded-full px-4 py-2" @click.native="confirm = false">انصراف</btn>
          <space/>
          <btn class="bg-emerald-600 text-white rounded-full px-4 py-2" @click.native="issue">صدور فاکتور</btn>
        </row>
      </div>
    </xdialog>
  </sidebar>
  <inertia-head>
    <title>نمایش سفارش</title>
  </inertia-head>
</template>
<script>
import {
  mdiAccount,
  mdiAlertCircle,
  mdiArrowLeft,
  mdiArrowRight,
  mdiBank, mdiBasket, mdiBasketFill,
  mdiCalendar,
  mdiCreditCard,
  mdiCreditCardWireless,
  mdiCheckboxMultipleBlank, mdiNote,
  mdiCheckCircle,
  mdiCircleSlice5,
  mdiCashCheck,
  mdiBankTransfer,
  mdiBankCheck,
  mdiServerNetwork,
  mdiCloseCircle,
  mdiCreditCardMultiple,
  mdiCreditCardRemove, mdiCube, mdiImageSizeSelectLarge,
  mdiMapMarker,
  mdiPound, mdiSackPercent,
  mdiSendCircle,
  mdiCashMarker,
  mdiTruckDeliveryOutline,
  mdiEmailSearchOutline,
  mdiCellphone,
  mdiChevronDown,
  mdiServer,
  mdiScriptTextOutline,
  mdiMessageFastOutline,
  mdiCloseNetwork, mdiCash, mdiClockOutline, mdiFileDocumentOutline
} from '@mdi/js';
import Sidebar from '@/components/side/admin'

export default {
  components: {Sidebar},
  data() {
    const factor = {}
    const bags = (this.$page.props.order || {}).bags || []
    bags.map(bag => factor[bag.id] = {price: bag.price, percent: bag.percent, count: parseInt(String(bag.count)), out: bag.available === 0})
    return {
      confirm: false,
      loading: false,
      factor: factor,
      stateMenu: false,
      daysModel: '',
      trackingModel: '',
      icons: {
        error: mdiCloseNetwork,
        note: mdiNote,
        token: mdiScriptTextOutline,
        server: mdiServer,
        sale: mdiBankTransfer,
        response: mdiServerNetwork,
        account: mdiAccount,
        left: mdiArrowLeft,
        right: mdiArrowRight,
        date: mdiCalendar,
        pan: mdiCreditCardWireless,
        card: mdiCreditCard,
        shape: mdiPound,
        cancel: mdiCloseCircle,
        check: mdiCheckCircle,
        progress: mdiCircleSlice5,
        message: mdiMessageFastOutline,
        alert: mdiAlertCircle,
        send: mdiSendCircle,
        basket: mdiBasket,
        basketFill: mdiBasketFill,
        map: mdiMapMarker,
        bank: mdiBank,
        reference: mdiBankCheck,
        cardCheck: mdiCreditCardMultiple,
        cardFailed: mdiCreditCardRemove,
        model: mdiCheckboxMultipleBlank,
        product: mdiCube,
        percent: mdiSackPercent,
        phone: mdiCellphone,
        size: mdiImageSizeSelectLarge,
        sendMap: mdiCashMarker,
        delivery: mdiTruckDeliveryOutline,
        tracking: mdiEmailSearchOutline,
        menu: mdiChevronDown,
        money: mdiCash,
        clock: mdiClockOutline,
        final: mdiCashCheck,
        factor: mdiFileDocumentOutline,
      },
      order: this.$page.props.order
    }
  },
  mounted() {
    this.daysModel = this.order.days
    this.trackingModel = this.order.tracking
    if (this.order.state === 6) this.refresh()
  },
  computed: {
    invoice() {
      let price = 0
      this.order.bags.map(bag => price += this.line(bag))
      return price
    },
    unavailable() {
      return this.order.bags.filter(bag => this.factor[bag.id] && this.factor[bag.id].out).length
    }
  },
  methods: {
    refresh() {
      const factor = {}
      this.order.bags.map(bag => factor[bag.id] = {price: bag.price, percent: bag.percent, count: parseInt(String(bag.count)), out: bag.available === 0})
      this.factor = factor
    },
    changed(bag) {
      const data = this.factor[bag.id]
      return !!data && parseInt(data.count) !== parseInt(String(bag.requested || bag.count))
    },
    unit(bag) {
      const data = this.factor[bag.id]
      if (data && data.out) return 0
      const price = data ? parseInt(data.price) || 0 : parseInt(bag.price) || 0
      const percent = data ? parseInt(data.percent) || 0 : parseInt(bag.percent) || 0
      return price * (1 - percent / 100)
    },
    line(bag) {
      const data = this.factor[bag.id]
      const count = data ? parseInt(data.count) || 0 : parseInt(String(bag.count))
      if (bag.width && bag.height && bag.width > 0 && bag.height > 0) return this.unit(bag) * count * (bag.width / 100 * bag.height / 100)
      return this.unit(bag) * count
    },
    async resend() {
      await this.axios.post('/admin/order/' + this.order.id + '/invoice').then(() => {
        this.$store.dispatch('alerts/update', {message: 'پیامک فاکتور دوباره برای مشتری ارسال شد .', type: 'success'})
      }).catch(() => this.$store.dispatch('alerts/update', {message: 'مشکلی پیش آمده است , ما در حال رفع مشکل هستیم , لطفا صبور باشید .', type: 'error'}))
    },
    async issue() {
      if (this.loading) return
      this.loading = true
      const bags = this.order.bags.map(bag => {
        const data = this.factor[bag.id]
        return {
          id: bag.id,
          price: (data.price || '').toString().replace(/[^\d]/g, ''),
          percent: parseInt(data.percent) || 0,
          count: parseInt(data.count) || parseInt(String(bag.count)) || 1,
          available: data.out ? 0 : 1
        }
      })
      await this.axios.put('/admin/order/' + this.order.id + '/invoice', {bags}).then(res => {
        this.order = res.data.order
        this.confirm = false
        this.$store.dispatch('alerts/update', {message: 'فاکتور صادر شد و پیامک آن به مشتری ارسال شد .', type: 'success'})
      }).catch(err => {
        const message = err.response && typeof err.response.data === 'string' ? err.response.data : 'مشکلی پیش آمده است , ما در حال رفع مشکل هستیم , لطفا صبور باشید .'
        this.$store.dispatch('alerts/update', {message: message, type: 'error'})
      })
      this.loading = false
    },
    async updateOrder(state) {
      this.order = await this.axios.put('/admin/order/' + this.order.id, {state: state, days: this.daysModel, tracking: this.trackingModel}).then(res => {
        this.$store.dispatch('alerts/update', {message: 'سفارش بروز شد .', type: 'success'})
        return res.data.order
      }).catch(() => this.$store.dispatch('alerts/update', {message: 'مشکلی پیش آمده است , ما در حال رفع مشکل هستیم , لطفا صبور باشید .', type: 'error'}))
    },
    sendingetPrice(order) {
      let price = 0;
      order.bags.forEach(bag => {
        let real = bag.price * (1 - bag.percent / 100)
        if (bag.width && bag.height && bag.width > 0 && bag.height > 0) price += bag.count * (real * (bag.width / 100 * bag.height / 100))
        else price += bag.count * real
      })
      return price < 5000000 ? "هزینه ارسال " + this.getPrice(100000) + " تومان" : "رایگان"
    },
    getStateIcon(state) {
      switch (state) {
        case 0:
          return this.icons.cancel
        case 2:
          return this.icons.alert
        case 3:
          return this.icons.progress
        case 4:
          return this.icons.send
        case 5:
          return this.icons.check
        case 6:
          return this.icons.clock
        case 7:
          return this.icons.factor
      }
    },
    getDimension(dimension) {
      if (dimension < 100) {
        return this.getNumber(dimension) + ' سانتی متر'
      } else if (dimension >= 100 && dimension < 100000) {
        return this.getNumber(dimension / 100) + ' متر'
      } else {
        return this.getNumber(dimension / 100000) + ' کیلو متر'
      }
    },
    getPayState(state) {
      switch (state) {
        case 0:
          return 'ناموفق'
        case 1:
          return 'موفق'
      }
    },
    getPriceX(bag) {
      if (bag.width && bag.height && bag.width > 0 && bag.height > 0) {
        return this.getPrice(bag.price * (bag.width / 100 * bag.height / 100))
      } else {
        return this.getPrice(bag.price)
      }
    },
    getReal(bag) {
      if (bag.width && bag.height && bag.width > 0 && bag.height > 0) {
        return this.getPrice((bag.price * (1 - bag.percent / 100)) * (bag.width / 100 * bag.height / 100))
      } else {
        return this.getPrice(bag.price * (1 - bag.percent / 100))
      }
    }
  }
}
</script>
