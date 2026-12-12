<template>
  <container class="h-full mt-4">
    <row v-if="invoiceMode && invoice && invoice.state === 6" class="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
      <icon :name="icons.clock" size="22" class="text-amber-600"/>
      <div class="pr-2">
        <p class="mb-1 font-bold">درخواست صدور فاکتور شما ثبت شد</p>
        <p class="mb-0 text-sm">
          سفارش {{ getNumber(invoice.id) }} در نوبت بررسی کارشناسان فروش است. صدور فاکتور ممکن است تا چند ساعت کاری
          زمان ببرد. به محض صدور فاکتور , لینک آن با پیامک برای شما ارسال خواهد شد.
          در این مرحله نیازی به پرداخت هیچ مبلغی نیست.
        </p>

        <inertia-link :href="'/profile/orders/' + invoice.id" title="جزئیات سفارش">
          <btn class="bg-neutral-900 text-white rounded-full px-4 py-2 mt-2">جزئیات سفارش</btn>
        </inertia-link>
      </div>
    </row>
    <row v-else-if="invoiceMode && invoice && invoice.state === 7" class="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
      <icon :name="icons.check" size="22" class="text-emerald-600"/>
      <div class="pr-2">
        <p class="mb-1 font-bold">فاکتور سفارش {{ getNumber(invoice.id) }} صادر شد</p>
        <p class="mb-2 text-sm">
          فاکتور شما آماده پرداخت است , مهلت پرداخت تا
          {{ new Date(invoice.invoice_due).toLocaleDateString('fa' , {month : 'long' , day : '2-digit' , hour : '2-digit' , minute : '2-digit'}) }}
          می باشد. پس از مهلت , سفارش به صورت خودکار لغو خواهد شد.
        </p>
        <inertia-link :href="'/profile/factor/' + invoice.id" title="مشاهده فاکتور">
          <btn class="bg-neutral-900 text-white rounded-full px-4 py-2">مشاهده و پرداخت فاکتور</btn>
        </inertia-link>
      </div>
    </row>
    <row v-if="bags.length === 0 && visible" class="mx-0 justify-center h-full items-center">
      <w>
        <div class="pa-3">
          <icon :name="icons.basketFill" size="100"/>
          <p class="  mt-8 body-2 text-center grey--text">
            در سبد کالا محصولی وجود ندارد
          </p>
        </div>
      </w>
    </row>
    <row v-else>
      <w class="md:pl-3" lg="2/3" md="7/12" xl="3/4">
        <row v-if="!authenticated" class="bg-neutral-200 shadow-lg rounded-xl p-3 mb-4">
          <icon :name="icons.alert" size="20"/>
          <span class="pr-1.5">لطفا برای پرداخت و تکمیل خرید , وارد حساب کاربری خود شوید.</span>
        </row>
        <row v-if="authenticated && !verified" class="bg-neutral-200 rounded-xl shadow-lg p-3 mb-4">
          <inertia-link :headers="{basket: true}" href="/profile/information" title="اطلاعات حساب">
            <row nowrap>
              <icon :name="icons.alert" size="20"/>
              <span class="pr-1.5">لطفا اطلاعات حساب کاربری خود را تکمیل کنید.</span>
            </row>
          </inertia-link>
        </row>
        <div v-if="authenticated && verified" class="px-3 py-3 mb-4 div-wrapper bg-neutral-200 shadow-lg rounded-xl">
          <p class="mb-0">
            <icon :name="icons.map" class="transform translate-y-1" inline size="20"></icon>
            <span
                v-text=" 'ارسال به ' + user.information.province + '، ' + user.information.city + '، ' + user.information.address + '، پلاک ' + getNumber(user.information.plate) + getFloor(user.information.floor)">
            </span>
            <inertia-link :headers="{basket: true}" href="/profile/information" title="تغییر آدرس">
              <btn class="px-0 text-neutral-600 text-sm">تغییر آدرس</btn>
            </inertia-link>
          </p>
        </div>
        <card v-for="(bag , index) in bags" :key="bag.id" class="mb-4 relative" style="cursor: pointer">
          <row class="mx-0 pl-7">
            <w all="1/3" class="p-2 sm:p-0 md:p-2 lg:p-0" lg="2/6" md="1/3" sm="5/12" xl="1/4">
              <inertia-link :href="'/product/' + bag.pid + '/' + bag.name.replace(/\s/g , '-')" :title="bag.name">
                <img :alt="bag.name" :src="bag.photo" class="bag-photo"/>
              </inertia-link>
            </w>
            <w all="2/3" class="p-2.5 " lg="4/6" md="2/3" sm="7/12" xl="3/4">
              <inertia-link :href="'/product/' + bag.pid + '/' + bag.name.replace(/\s/g , '-')" :title="bag.name">
                <p class="mb-0">
                  <icon :name="icons.product" class="transform translate-y-1" inline size="18"></icon>
                  <span class="pr-1">
                  {{ getNumber(bag.name) }}
                  </span>
                </p>
                <p v-if="bag.model !== 'single'" class="mb-0 mt-1 ">
                  <icon :name="icons.model" class="transform translate-y-1" inline size="18"></icon>
                  <span class="pr-1">
                  {{ getNumber(bag.model) }}
                  </span>
                </p>
                <p v-if="bag.percent > 0" class="mb-0 mt-1 ">
                  <icon :name="icons.money" class="transform translate-y-1 text-neutral-500" color="red" inline size="18"></icon>
                  <del>
                    {{ getPriceX(bag) }} تومان
                  </del>
                </p>
                <p class="mb-0 mt-1 ">
                  <icon :class="{'text-neutral-500' : bag.percent > 0}" :name="icons.money" class="transform translate-y-1" inline size="18"></icon>
                  <span class="pr-1">
                  {{ getCalculated(bag) }} تومان
                  <span v-if="bag.count > 1" class="text-neutral-500">({{ bag.type === 'رول' ? 'هر رول' : 'هر عدد' }})</span>
                  </span>
                </p>
                <p v-if="bag.count > 1" class="mb-0 mt-1 font-bold text-emerald-700">
                  <icon :name="icons.money" class="transform translate-y-1" inline size="18"></icon>
                  <span class="pr-1">مجموع {{ getNumber(bag.count) }} {{ bag.type }} : {{ getBagTotal(bag) }} تومان</span>
                </p>
                <p v-if="bag.percent > 0" class="mb-0 mt-1 ">
                  <icon :name="icons.percent" class="transform translate-y-1" inline size="18"></icon>
                  <span class="pr-1">
                  {{ getNumber(bag.percent) }} درصد تخفیف
                  </span>
                </p>
                <p class="mb-0 mt-1 ">
                  <icon :name="icons.basket" class="transform translate-y-1" inline size="18"></icon>
                  <span v-if="bag.count > 0" class="pr-1"> {{ getNumber(bag.count) + ' ' + bag.type }}</span>
                  <span v-if="bag.width && bag.height && bag.width > 0 && bag.height > 0" class="pr-1" v-text="getDimension(bag.width)"></span>
                  <span v-if="bag.width && bag.height && bag.width > 0 && bag.height > 0">در</span>
                  <span v-if="bag.width && bag.height && bag.width > 0 && bag.height > 0" v-text="getDimension(bag.height)"></span>
                  <span v-if="bag.count === 0" class="pr-1">موجودی این محصول به پایان رسیده است</span>
                </p>
                <p v-if="bag.count > 0 && bag.change && parseInt(bag.change) !== 0" class="mb-0 mt-1 ">
                  <icon :class="parseInt(bag.change) <= 0  ? 'text-neutral-600' : 'text-neutral-600'" :name="parseInt(bag.change) <= 0 ? icons.up : icons.down"
                        class="transform translate-y-1" inline
                        size="18"></icon>
                  <span v-if="parseInt(bag.change) <= 0" class="pr-1">قیمت این محصول {{ getPrice(Math.abs(bag.change)) }} تومان افزایش یافته است</span>
                  <span v-else class="pr-1">قیمت این محصول {{ getPrice(bag.change) }} تومان کاهش یافته است</span>
                </p>
              </inertia-link>
              <div v-if="bag.count > 0" class="flex flex-wrap items-center gap-3 mt-2">
                <span class="text-sm text-neutral-600">تعداد :</span>
                <div class="flex items-center rounded-lg border border-neutral-300 bg-neutral-100 overflow-hidden">
                  <button type="button" aria-label="افزایش تعداد" @click="increase(index)" class="px-3 py-1 text-xl leading-none text-neutral-700 hover:bg-neutral-200 active:bg-neutral-300">+</button>
                  <span class="px-3 py-1 text-base font-bold text-center min-w-10" v-text="getNumber(bag.count)"/>
                  <button type="button" aria-label="کاهش تعداد" @click="decrease(index)" class="px-3 py-1 text-xl leading-none text-neutral-700 hover:bg-neutral-200 active:bg-neutral-300">−</button>
                </div>
                <span class="text-sm text-neutral-600" v-text="bag.type"/>
              </div>
              <div class="mt-3">
                <div class="rounded-xl border bg-white transition-colors duration-200 focus-within:ring-2 focus-within:ring-emerald-100"
                     :class="(bag.note || '').length > 0 ? 'border-emerald-300' : 'border-neutral-200'">
                  <div class="flex items-center justify-between px-3 pt-2.5">
                    <label :for="'note-' + index" class="flex items-center gap-1.5 text-xs font-bold text-neutral-700">
                      <icon :name="icons.note" inline size="16" :class="(bag.note || '').length > 0 ? 'text-emerald-600' : 'text-neutral-400'"/>
                      <span>یادداشت محصول</span>
                    </label>
                    <span class="text-[11px] font-semibold tabular-nums"
                          :class="(bag.note || '').length >= 200 ? 'text-amber-600' : 'text-neutral-400'"
                          v-text="getNumber((bag.note || '').length) + ' / ' + getNumber(200)"/>
                  </div>
                  <textarea :id="'note-' + index" :value="bag.note || ''" @input="setNote(index , $event.target.value)" maxlength="200" rows="2"
                            :placeholder="notePlaceholder"
                            class="note-area w-full resize-none bg-white px-3 py-2 text-sm leading-6 text-neutral-800 placeholder:text-neutral-400 focus:outline-none"></textarea>
                  <div class="flex items-center gap-2.5 px-3 pb-2.5">
                    <div class="h-1 flex-1 overflow-hidden rounded-full bg-neutral-200">
                      <div class="h-full rounded-full transition-all duration-300"
                           :class="(bag.note || '').length >= 200 ? 'bg-amber-400' : 'bg-emerald-500'"
                           :style="{ width: ((bag.note || '').length / 200 * 100) + '%' }"></div>
                    </div>
                    <button v-if="(bag.note || '').length > 0" type="button" @click="setNote(index , '')"
                            aria-label="پاک کردن یادداشت"
                            class="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-700 active:scale-95">
                      <icon :name="icons.close" inline size="13"/>
                      <span>پاک کردن</span>
                    </button>
                  </div>
                </div>
                <p v-if="(bag.note || '').length >= 200" class="mt-1.5 flex items-center gap-1 text-[11px] text-amber-600">
                  <icon :name="icons.alert" inline size="13"/>
                  <span>به حداکثر طول مجاز یادداشت (۲۰۰ کاراکتر) رسیدید</span>
                </p>
              </div>
            </w>
            <div class="absolute w-9 px-0.5 h-full top-0 left-0 bg-neutral-100 flex items-start justify-center pt-2">
              <btn icon="پاک کردن از سبد خرید" @click.native="deleteBag(index)">
                <icon :name="icons.delete" size="22"></icon>
              </btn>
            </div>
          </row>
        </card>
      </w>
      <w v-if="bags.length > 0" lg="1/3" md="5/12" xl="1/4">
        <card>
          <row class="px-4 py-2 bg-emerald-50 text-sm text-emerald-800 items-center">
            <icon :name="icons.clock" size="16"/>
            <span class="pr-1.5">زمان تقریبی ارسال : ۳ روز پس از پرداخت فاکتور</span>
          </row>
          <row class="py-4 bg-neutral-100">
            <h3 class="px-4">تسویه حساب</h3>
            <space/>
            <h4 class="px-4">
              {{ getNumber(bags.length) }} عدد کالا
            </h4>
          </row>
          <row class="mx-3  pa-4 py-6 flex-column">
            <w>
              <row>
                <span class="mb-0">قیمت کالا ها</span>
                <space/>
                <span class="mb-0">{{ getPrice(Math.floor(totalPrice)) }} تومان</span>
              </row>
              <div class="my-4 h-0.5 bg-neutral-200"></div>
              <row v-if="totalCalculatedPercent > 0" class="mt-2 pink--text">
                <span class="mb-0">تخفیف کالا ها</span>
                <space/>
                <span class="mb-0">({{ getPrice(Math.floor(totalCalculatedPercent * 1000) / 10) }}%) {{ getPrice(Math.floor(totalPercent)) }} تومان</span>
              </row>
              <div v-if="totalCalculatedPercent > 0" class="my-4 h-0.5 bg-neutral-200"></div>
              <row class="mt-2 ">
                <span class="mb-0">هزینه ارسال</span>
                <space/>
                <span class="mb-0">پس کرایه باربری</span>
              </row>
              <!--  <row class="mt-2 ">-->
              <!--    <span class="mb-0">هزینه ارسال</span>-->
              <!--    <space/>-->
              <!--    <span v-if="sendingPrice === 0" class="mb-0">رایگان</span>-->
              <!--    <span v-else class="mb-0">{{ getPrice(sendingPrice) }} تومان</span>-->
              <!--  </row>-->
              <div class="my-4 h-0.5 bg-neutral-200"></div>
              <row class="mt-2">
                <span class="mb-0">{{ invoiceMode ? 'برآورد مبلغ' : 'مبلغ قابل پرداخت' }}</span>
                <space/>
                <span class="mb-0">
                    {{ getPrice(parseInt(totalCalculated)) }}
                    تومان
                  </span>
              </row>
              <row v-if="invoiceMode" class="mt-2">
                <span class="mb-0 text-xs text-neutral-500">با ثبت درخواست، موجودی و قیمت روز محصولات بررسی شده و فاکتور نهایی برای شما ارسال خواهد شد.</span>
              </row>
            </w>
          </row>
          <row class="mx-4 pb-4">
            <btn v-if="authenticated && verified && invoiceMode" class="mx-auto w-full rounded-xl bg-emerald-600 text-white font-bold shadow-md hover:bg-emerald-700 py-3 text-base" @click.native="request()">
              <icon :name="icons.invoice" size="20" class="ml-2"/>
              درخواست صدور فاکتور
            </btn>
            <btn v-else-if="authenticated && verified" class="mx-auto border rounded-full border-neutral-900 w-full text-center" @click.native="pay()">
              پرداخت
            </btn>
            <inertia-link v-else-if="authenticated && !verified" :headers="{basket: true}" href="/profile/information" title="اطلاعات حساب">
              <btn class="mx-auto border rounded-full border-neutral-900 w-full text-center">
                لطفا مشخصات خود را ثبت کنید!
              </btn>
            </inertia-link>
            <btn v-else class="mx-auto border border-neutral-900 w-full rounded-full text-center" @click.native="$store.commit('authentication/dialog' , true)">
              لطفا وارد حساب کاربری خود شوید!
            </btn>
          </row>
        </card>
      </w>
    </row>
    <xdialog v-model="dialog">
      <div class="flex justify-center align-center p-6 bg-white rounded-xl">
        <icon :name="invoiceMode ? icons.check : icons.bank" class="animate-bounce"/>
        <span class="pr-2">{{ invoiceMode ? 'در حال ثبت درخواست صدور فاکتور' : 'در حال انتقال به درگاه' }}</span>
      </div>
    </xdialog>
  </container>
  <inertia-head>
    <title>سبد خرید</title>
  </inertia-head>
</template>
<script>
import {
  mdiBankOutline,
  mdiCube,
  mdiBasket,
  mdiClockOutline,
  mdiArrowUp,
  mdiAccount,
  mdiCheckCircle,
  mdiArrowDown,
  mdiMapMarker,
  mdiBasketFill,
  mdiSackPercent,
  mdiAlertCircle,
  mdiArrowUpBoldBox,
  mdiArrowDownBoldBox,
  mdiBasketRemoveOutline,
  mdiCheckboxMultipleBlank, mdiCash, mdiNote, mdiClose,
  mdiFileDocumentOutline,
} from '@mdi/js';
import {submitToGateway} from '@/js/gateway';

export default {
  data() {
    return {
      visible: false,
      dialog: false,
      notePlaceholder: 'مثال کد آلبوم , نام آلبوم ,صفحه یا لت نامبر',
      icons: {
        plus: mdiArrowUp,
        bank: mdiBankOutline,
        clock: mdiClockOutline,
        product: mdiCube,
        basket: mdiBasket,
        check: mdiCheckCircle,
        map: mdiMapMarker,
        account: mdiAccount,
        minus: mdiArrowDown,
        money: mdiCash,
        up: mdiArrowUpBoldBox,
        alert: mdiAlertCircle,
        percent: mdiSackPercent,
        basketFill: mdiBasketFill,
        down: mdiArrowDownBoldBox,
        delete: mdiBasketRemoveOutline,
        invoice: mdiFileDocumentOutline,
        model: mdiCheckboxMultipleBlank,
        note: mdiNote,
        close: mdiClose
      }
    }
  },
  computed: {
    user() {
      return this.$store.state.authentication.user
    },
    invoice() {
      return this.$page.props.invoice
    },
    invoiceMode() {
      return this.$page.props.checkout && this.$page.props.checkout.method === 'invoice'
    },
    verified() {
      return this.$store.state.authentication.user.first_name
    },
    authenticated() {
      return this.$store.state.authentication.authenticated
    },
    bags() {
      return this.$store.state.basket.bags
    },
    bagsCount() {
      return this.$store.getters['basket/bagsCount']
    },
    totalPrice() {
      return this.$store.getters['basket/totalPrice']
    },
    totalPercent() {
      return this.totalPrice - this.totalCalculated
    },
    sendingPrice() {
      if (this.bags.length < 1)
        return 0
      else {
        if (this.totalCalculated < 5000000) return 100000;
        else return 0;
      }
    },
    totalCalculatedPercent() {
      return this.totalPercent / this.totalPrice;
    },
    totalCalculated() {
      return this.$store.getters['basket/totalCalculated']
    },
  },
  mounted() {
    this.dialog = false
    this.visible = true
  },
  methods: {
    setNote(index, value) {
      value = (value || '').slice(0, 200)
      if (this.authenticated) this.$store.dispatch('basket/note', {index, value});
      else this.$store.commit('basket/note', {index, value});
      this.syncNoteField(index)
    },
    syncNoteField(index) {
      const field = document.getElementById('note-' + index)
      if (!field) return
      const note = (this.bags[index] && this.bags[index].note) || ''
      if (field.value === note) return
      const caret = Math.min(field.selectionEnd, note.length)
      field.value = note
      field.setSelectionRange(caret, caret)
    },
    deleteBag(index) {
      if (this.authenticated) this.$store.dispatch('basket/remove', index);
      else this.$store.commit('basket/remove', index);
    },
    increase(index) {
      if (this.authenticated) this.$store.dispatch('basket/increase', index);
      else this.$store.commit('basket/increase', index);
    },
    decrease(index) {
      if (this.authenticated) this.$store.dispatch('basket/decrease', index);
      else this.$store.commit('basket/decrease', index);
    },
    getFloor(floor) {
      if (floor === null)
        return '';
      else
        return "، واحد " + this.getNumber(floor)
    },
    getPriceX(bag) {
      if (bag.width && bag.height && bag.width > 0 && bag.height > 0) {
        return this.getPrice(bag.price * (bag.width / 100 * bag.height / 100))
      } else {
        return this.getPrice(bag.price)
      }
    },
    getCalculated(bag) {
      if (bag.width && bag.height && bag.width > 0 && bag.height > 0) {
        return this.getPrice((parseInt(bag.calculated).toFixed() * (bag.width / 100 * bag.height / 100)).toString())
      } else {
        return this.getPrice(parseInt(bag.calculated).toFixed().toString())
      }
    },
    getBagTotal(bag) {
      let unit
      if (bag.width && bag.height && bag.width > 0 && bag.height > 0) {
        unit = parseInt(bag.calculated).toFixed() * (bag.width / 100 * bag.height / 100)
      } else {
        unit = parseInt(bag.calculated).toFixed()
      }
      return this.getPrice(Math.floor(unit * bag.count))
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
    async precheck() {
      if (parseInt(this.totalCalculated) > 200000000) {
        await this.$store.dispatch('alerts/update', {message: 'حداکثر مبلغ خرید ۲۰۰ میلیون است, برای خرید های با مبالغ بالاتر باید چند سفارش انجام دهید', type: 'warning'})
        this.dialog = false
        return false
      }
      let flag = true;
      await this.axios.get('/bags').then(res => {
        res.data.map(clientBag => {
          if (!flag) return;
          let serverBag = this.bags.find(serverBag => serverBag.pid === clientBag.pid && serverBag.model === clientBag.model);
          flag = serverBag.price === clientBag.price && parseInt(serverBag.percent) === parseInt(clientBag.percent) && parseInt(serverBag.count) === parseInt(clientBag.count);
        })
      })
      if (!flag) {
        this.dialog = false
        await this.$store.dispatch('alerts/update', {message: 'تغییراتی در سبد خرید اعمال شده است , صفحه دوباره بارگذاری میشود.', type: 'warning'})
        return setTimeout(() => window.location = '/basket', 3000)
      }
      return true
    },
    errors(err) {
      this.dialog = false
      if (err.response.status === 403)
        this.$store.dispatch('alerts/update', {message: 'لطفا ثبت نام خود را کامل کنید.', type: 'error'})
      else if (err.response.status === 422) {
        this.$store.dispatch('alerts/update', {message: err.response.data, type: 'warning'})
        setTimeout(() => window.location = '/basket', 3000)
      } else
        this.$store.dispatch('alerts/update', {message: 'مشکلی پیش آمده است, ما در حال رفع مشکل هستیم, لطفا صبور باشید .', type: 'error'})
    },
    async request() {
      if (this.dialog) return
      this.dialog = true
      if (!this.authenticated) return this.dialog = false
      if (!await this.precheck()) return
      this.axios.get('/invoice').then(() => {
        this.dialog = false
        this.$store.commit('basket/clear')
        this.$store.dispatch('alerts/update', {message: 'درخواست صدور فاکتور شما ثبت شد , به محض صدور فاکتور پیامک خواهد شد.', type: 'success'})
        this.$inertia.visit('/basket', {preserveState: true})
      }).catch(err => this.errors(err))
    },
    async pay() {
      if (this.dialog) return
      this.dialog = true
      if (!this.authenticated) return this.dialog = false
      if (!await this.precheck()) return
      this.axios.get('/pay').then(res => {
        this.dialog = false
        submitToGateway(res.data, this.user.number)
      }).catch(err => {
        if (err.response.status === 429) {
          this.dialog = false
          return this.$store.dispatch('alerts/update', {
            message: 'سفارشات در حال پردازش بسیاری ثبت شده است , لطفا آنها را پرداخت کنید یا منتظر باشید تا لغو شوند.',
            type: 'warning'
          })
        }
        if (err.response.status === 418) {
          this.dialog = false
          return this.$store.dispatch('alerts/update', {
            message: 'امروز سفارشات زیادی بدلیل عدم پرداخت لغو شده است , تا ۲۴ ساعت آینده امکان خریدن محصولات ممکن نیست.',
            type: 'warning'
          })
        }
        this.errors(err)
      })
    },
  },
}
</script>

<style scoped>
.note-area {
  background-color: #ffffff;
  border-radius: 0 0 0.75rem 0.75rem;
}
.note-area::selection {
  background: #a7f3d0;
  color: #064e3b;
}
</style>
