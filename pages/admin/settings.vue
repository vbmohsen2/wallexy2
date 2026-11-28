<template>
  <sidebar>
    <card class="p-4 mb-4">
      <row class="items-center">
        <icon :name="icons.basket" size="22"/>
        <span class="pr-2 font-bold">روش خرید و پرداخت</span>
        <space/>
        <span class="text-xs text-neutral-500">این تنظیم برای کل سایت اعمال می‌شود</span>
      </row>
      <row class="mx-0 mt-4">
        <w sm="1/2" class="px-2">
          <div :class="method === 'bank' ? 'border-emerald-500 bg-emerald-50' : 'border-neutral-200 bg-white'"
               class="rounded-xl border-2 p-4 cursor-pointer transition" @click="method = 'bank'">
            <row class="items-center">
              <icon :name="icons.bank" size="20" :class="method === 'bank' ? 'text-emerald-600' : 'text-neutral-400'"/>
              <span class="pr-2 font-bold">پرداخت آنی در درگاه</span>
              <space/>
              <icon v-if="method === 'bank'" :name="icons.check" size="20" class="text-emerald-600"/>
            </row>
            <p class="mb-0 mt-2 text-xs text-neutral-600">
              کاربر در مرحله آخر سبد خرید به درگاه بانک منتقل می‌شود و با پرداخت آنلاین , سفارش نهایی می‌گردد.
            </p>
          </div>
        </w>
        <w sm="1/2" class="px-2 mt-4 sm:mt-0">
          <div :class="method === 'invoice' ? 'border-emerald-500 bg-emerald-50' : 'border-neutral-200 bg-white'"
               class="rounded-xl border-2 p-4 cursor-pointer transition" @click="method = 'invoice'">
            <row class="items-center">
              <icon :name="icons.factor" size="20" :class="method === 'invoice' ? 'text-emerald-600' : 'text-neutral-400'"/>
              <span class="pr-2 font-bold">صدور فاکتور توسط کارشناس فروش</span>
              <space/>
              <icon v-if="method === 'invoice'" :name="icons.check" size="20" class="text-emerald-600"/>
            </row>
            <p class="mb-0 mt-2 text-xs text-neutral-600">
              کاربر به جای درگاه , دکمه «درخواست صدور فاکتور» را می‌بیند. پس از بررسی شما و صدور فاکتور , پیامک لینک
              فاکتور برای مشتری ارسال می‌شود و او تا پایان مهلت می‌تواند فاکتور را چاپ و پرداخت کند.
            </p>
          </div>
        </w>
      </row>
    </card>
    <card class="p-4 mb-4">
      <row class="items-center">
        <icon :name="icons.clock" size="22"/>
        <span class="pr-2 font-bold">مهلت پرداخت فاکتور</span>
      </row>
      <row class="mx-0 mt-4 items-center">
        <w sm="1/4" class="pl-3">
          <input v-model="hours" class="input" dir="ltr" placeholder="24">
        </w>
        <w>
          <row class="flex-wrap gap-2">
            <btn v-for="option in [12, 24, 48, 72]" :key="option"
                 :class="parseInt(hours) === option ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-600'"
                 class="px-3 py-1.5 rounded-lg text-xs font-semibold" @click.native="hours = option">
              {{ getNumber(option) + ' ساعت' }}
            </btn>
          </row>
        </w>
        <space/>
      </row>
      <p class="mb-0 mt-3 text-xs text-neutral-500">
        پس از صدور فاکتور , اگر مشتری تا این مهلت پرداخت نکند سفارش به صورت خودکار لغو و پیامک لغو ارسال می‌شود.
        همین عدد در پارامتر زمان پیامک فاکتور برای مشتری ارسال می‌گردد.
      </p>
    </card>
    <row class="items-center">
      <span class="text-sm text-neutral-500">روش فعلی :</span>
      <span class="pr-1 text-sm font-bold" v-text="checkout.method === 'invoice' ? 'صدور فاکتور توسط کارشناس فروش' : 'پرداخت آنی در درگاه'"></span>
      <space/>
      <btn class="bg-neutral-900 text-white rounded-full px-6 py-2.5" @click.native="save">ذخیره تنظیمات</btn>
    </row>
    <inertia-head>
      <title>تنظیمات خرید و پرداخت</title>
    </inertia-head>
  </sidebar>
</template>
<script>
import {mdiBank, mdiClockOutline, mdiCheckCircle, mdiFileDocumentOutline, mdiShoppingOutline} from '@mdi/js';
import Sidebar from '@/components/side/admin'

export default {
  components: {Sidebar},
  data() {
    return {
      method: this.$page.props.checkout.method,
      hours: this.$page.props.checkout.hours,
      icons: {
        bank: mdiBank,
        clock: mdiClockOutline,
        check: mdiCheckCircle,
        factor: mdiFileDocumentOutline,
        basket: mdiShoppingOutline,
      }
    }
  },
  computed: {
    checkout() {
      return this.$page.props.checkout
    }
  },
  methods: {
    async save() {
      const hours = parseInt(this.hours)
      if (isNaN(hours) || hours < 1 || hours > 720) {
        return this.$store.dispatch('alerts/update', {message: 'مهلت پرداخت باید عددی بین ۱ تا ۷۲۰ ساعت باشد .', type: 'warning'})
      }
      await this.axios.post('/admin/settings', {method: this.method, hours: hours}).then(res => {
        this.$store.dispatch('alerts/update', {message: 'تنظیمات ذخیره شد و برای کل سایت اعمال شد .', type: 'success'})
        this.$inertia.visit('/admin/settings', {preserveState: true})
      }).catch(() => this.$store.dispatch('alerts/update', {message: 'مشکلی پیش آمده است , ما در حال رفع مشکل هستیم , لطفا صبور باشید .', type: 'error'}))
    }
  }
}
</script>
