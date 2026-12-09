<template>
  <sidebar>
    <div class="bg-neutral-200 rounded-xl p-1 mb-4">
      <row class="p-3">
        <label class="relative w-full">
          <input v-model="searchModel" class="w-full h-11 border rounded-sm border-neutral-500 bg-neutral-200 focus:outline-none px-3" placeholder="جستجوی سفارش"
                 @keypress.enter="search">
          <btn class="absolute top-1.5 left-1" icon @click.native="search">
            <icon :name="icons.search" size="20"/>
          </btn>
        </label>
      </row>

      <div class="flex flex-wrap items-center gap-2 px-3 pb-3">
        <span class="text-sm text-neutral-500 ml-1">وضعیت:</span>
        <button v-for="filter in filters" :key="filter.value" type="button"
                class="px-3 py-1.5 rounded-lg text-sm font-medium transition active:scale-95"
                :class="type === filter.value ? 'bg-neutral-800 text-white shadow' : 'bg-neutral-200 text-neutral-600 hover:bg-neutral-300'"
                v-text="filter.label"
                @click="updateType(filter.value)"/>
        <div class="flex-1"/>
        <div class="relative">
          <button type="button" class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-neutral-100 border border-neutral-300 hover:bg-neutral-200 transition active:scale-95"
                  @click="sortOpen = !sortOpen">
            <icon :name="icons.sort" size="18" class="text-neutral-500"/>
            <span v-text="currentSortLabel"/>
            <icon :name="icons.chevron" size="16" class="text-neutral-500 transition-transform" :class="sortOpen ? 'rotate-180' : ''"/>
          </button>
          <div v-if="sortOpen" v-click-outside="closeSort"
               class="absolute left-0 z-30 mt-1 w-44 rounded-xl border border-neutral-200 bg-white shadow-xl overflow-hidden">
            <button v-for="option in sorts" :key="option.value" type="button"
                    class="flex items-center justify-between w-full px-3 py-2.5 text-sm text-right transition hover:bg-neutral-100"
                    :class="sort === option.value ? 'text-neutral-900 font-semibold bg-neutral-50' : 'text-neutral-600'"
                    @click="updateSort(option.value)">
              <span v-text="option.label"/>
              <icon v-if="sort === option.value" :name="icons.check" size="16" class="text-emerald-600"/>
            </button>
          </div>
        </div>
      </div>
    </div>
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
import {
  mdiAlertCircle,
  mdiArrowLeft,
  mdiArrowRight,
  mdiCalendar,
  mdiCheck,
  mdiCheckCircle,
  mdiChevronDown,
  mdiCircleSlice5,
  mdiClockOutline,
  mdiCloseCircle,
  mdiFileDocumentOutline,
  mdiPound,
  mdiSendCircle,
  mdiMagnify,
  mdiCash,
  mdiSort,
} from "@mdi/js";
import Sidebar from '@/components/side/admin'
export default {
  components :{Sidebar},
  data() {
    return {
      searchModel: '',
      orders: this.$page.props.orders,
      page: this.$page.props.ordersPage,
      pages: this.$page.props.ordersPages,
      type: this.$page.props.ordersType || '',
      number: this.$page.props.ordersNumber || '',
      sort: this.$page.props.ordersSort || 'newest',
      sortOpen: false,
      filters: [
        {value: '', label: 'همه سفارشات'},
        {value: '6', label: 'در انتظار صدور فاکتور'},
        {value: '7', label: 'فاکتور صادر شده'},
        {value: '0', label: 'لغو شده'},
        {value: '3', label: 'در حال پردازش'},
        {value: '4', label: 'ارسال شده'},
        {value: '5', label: 'تحویل شده'},
      ],
      sorts: [
        {value: 'newest', label: 'جدیدترین'},
        {value: 'oldest', label: 'قدیمی‌ترین'},
        {value: 'expensive', label: 'گران‌ترین'},
        {value: 'cheap', label: 'ارزان‌ترین'},
      ],
      icons: {
        left: mdiArrowLeft,
        right: mdiArrowRight,
        date: mdiCalendar,
        shape: mdiPound,
        cancel: mdiCloseCircle,
        check: mdiCheck,
        checkCircle: mdiCheckCircle,
        clock: mdiClockOutline,
        factor: mdiFileDocumentOutline,
        progress: mdiCircleSlice5,
        alert: mdiAlertCircle,
        send: mdiSendCircle,
        search: mdiMagnify,
        money : mdiCash,
        sort: mdiSort,
        chevron: mdiChevronDown,
      },
    }
  },
  computed: {
    currentSortLabel() {
      const option = this.sorts.find(s => s.value === this.sort)
      return option ? option.label : 'جدیدترین'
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
          return this.icons.checkCircle
        case 6:
          return this.icons.clock
        case 7:
          return this.icons.factor
      }
    },
    buildUrl(overrides = {}) {
      const params = {type: this.type, number: this.number, sort: this.sort, page: 1, ...overrides}
      const query = new URLSearchParams()
      if (params.type) query.set('type', params.type)
      if (params.number) query.set('number', params.number)
      if (params.sort && params.sort !== 'newest') query.set('sort', params.sort)
      if (params.page && params.page > 1) query.set('page', String(params.page))
      const string = query.toString()
      return '/admin/orders' + (string ? '?' + string : '')
    },
    async updateType(type) {
      await this.$inertia.visit(this.buildUrl({type}))
    },
    closeSort() {
      this.sortOpen = false
    },
    async updateSort(sort) {
      this.sortOpen = false
      await this.$inertia.visit(this.buildUrl({sort}))
    },
    async search() {
      if (!this.searchModel.match(/(09[01239][0-9]{8}$)/)) {
        await this.$inertia.visit('/admin/order/' + this.searchModel)
        return
      }
      await this.$inertia.visit(this.buildUrl({number: this.searchModel, type: ''}))
    },
    async updatePage(page) {
      await this.$inertia.visit(this.buildUrl({page}))
    },

  }
}
</script>
