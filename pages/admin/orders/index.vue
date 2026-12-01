<template>
  <sidebar>
    <card class="p-1 mb-4">
      <row class="p-3">
        <label class="relative w-full">
          <input v-model="searchModel" class="w-full h-11 border rounded-sm border-neutral-500 bg-neutral-200 focus:outline-none px-3" placeholder="جستجوی سفارش"
                 @keypress.enter="search">
          <btn class="absolute top-1.5 left-1" icon @click.native="search">
            <icon :name="icons.search" size="20"/>
          </btn>
        </label>
      </row>
      <row class="pb-1">
        <space/>
        <btn @click.native="updateType(6)">در انتظار صدور فاکتور</btn>
        <btn @click.native="updateType(7)">فاکتور صادر شده</btn>
        <btn @click.native="updateType(0)"> لغو شده</btn>
        <btn @click.native="updateType(3)">در حال پردازش</btn>
        <btn @click.native="updateType(4)">ارسال شده</btn>
        <btn @click.native="updateType(5)">تحویل شده</btn>
      </row>
    </card>
    <card v-if="orders.length < 1" class="pa-3">
      <div class="mb-0 py-6 body-2 text-center flex justify-center">
        <icon :name="icons.alert" class="mx-1" size="18"/>
        <span>  سفارشی برای نمایش وجود ندارد.</span>
      </div>
    </card>
    <div v-for="order in orders" :key="order.id" class="shadow-lg mb-4 rounded-xl border border-neutral-200 overflow-hidden">
      <row class="pr-3 py-1 bg-neutral-200">
        <div class="flex">
          <icon :name="getStateIcon(order.state)" size="20"/>
          <span class="pr-1 py-2" v-text="getState(order.state)"></span>
        </div>
        <space/>
        <inertia-link :href="'/admin/order/' + order.id">
          <btn class="text-neutral-600">
            جزئیات سفارش
          </btn>
        </inertia-link>
      </row>
      <row class="p-3 bg-neutral-100 overflow-x-auto" nowrap>
        <w v-for="bag in order.bags" :key="bag.id" all="16" class="min-w-16 md:min-w-auto ml-3" :class="bag.available === 0 ? 'opacity-30 grayscale' : ''">
          <img :alt="bag.name" :src="bag.photo.replace('normal' , 'small')" class="w-full h-full rounded-lg">
        </w>
      </row>
      <row class="px-3 py-1 bg-neutral-200">
        <div class="flex">
          <icon :name="icons.money" size="20"/>
          <span class="pr-1 py-2" v-text="getOrderPrice(order)"></span>
        </div>
        <space/>
        <div class="flex">
          <icon :name="icons.date" size="20"/>
          <span class="pr-1 py-2" v-text="new Date(order.created_at).toLocaleDateString('fa')"></span>
        </div>
      </row>
    </div>
    <row v-if="pages > 1" class="bg-neutral-200 shadow-lg py-2 justify-center">
      <btn icon @click.native="page > 1 ? updatePage(--page) : updatePage(1)">
        <icon :name="icons.right" size="20"/>
      </btn>
      <span class="text-md pt-1.5 px-3" v-text="getNumber(page)"/>
      <span class="text-sm pt-1.5 pr-1" v-text="'/' + getNumber(pages)"/>
      <btn icon @click.native="page < pages ? updatePage(++page) : updatePage(pages)">
        <icon :name="icons.left" size="20"/>
      </btn>
    </row>
  </sidebar>
</template>
<script>
import {mdiAlertCircle, mdiArrowLeft, mdiArrowRight, mdiCalendar, mdiCheckCircle, mdiCircleSlice5, mdiClockOutline, mdiCloseCircle, mdiFileDocumentOutline, mdiPound, mdiSendCircle, mdiMagnify, mdiCash} from "@mdi/js";
import Sidebar from '@/components/side/admin'
export default {
  components :{Sidebar},
  data() {
    return {
      searchModel: '',
      orders: this.$page.props.orders,
      page: this.$page.props.ordersPage,
      pages: this.$page.props.ordersPages,
      ordersFilter: this.$page.props.ordersFilter,
      icons: {
        left: mdiArrowLeft,
        right: mdiArrowRight,
        date: mdiCalendar,
        shape: mdiPound,
        cancel: mdiCloseCircle,
        check: mdiCheckCircle,
        clock: mdiClockOutline,
        factor: mdiFileDocumentOutline,
        progress: mdiCircleSlice5,
        alert: mdiAlertCircle,
        send: mdiSendCircle,
        search: mdiMagnify,
        money : mdiCash,
      },
    }
  },
  methods: {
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
    async updateType(type) {
      await this.$inertia.visit('/admin/orders?type=' + type)
    },
    async search() {
      if (!this.searchModel.match(/(09[01239][0-9]{8}$)/)) {
        await this.$inertia.visit('/admin/order/' + this.searchModel)
        return
      }
      await this.$inertia.visit('/admin/orders?number=' + this.searchModel)
    },
    async updatePage(page) {
      await this.$inertia.visit('/admin/orders?' + (this.ordersFilter ? this.ordersFilter + '&' : '') + 'page=' + page)
    },

  }
}
</script>
