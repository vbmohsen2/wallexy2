<template>
  <div class="min-h-screen bg-neutral-50 pb-12">
    <container class="pt-4 md:pt-7">
      <nav aria-label="مسیر صفحه" class="mb-4 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500 md:text-xs">
        <inertia-link href="/" class="transition hover:text-neutral-900">خانه</inertia-link>
        <span aria-hidden="true">/</span>
        <template v-if="product.category">
          <inertia-link :href="categoryPath" class="transition hover:text-neutral-900" v-text="product.category.name"></inertia-link>
          <span aria-hidden="true">/</span>
        </template>
        <inertia-link :href="productPath" class="transition hover:text-neutral-900" v-text="product.name"></inertia-link>
        <span aria-hidden="true">/</span>
        <span class="font-bold text-neutral-800">گالری تصاویر</span>
      </nav>

      <header class="relative overflow-hidden rounded-3xl bg-gradient-to-l from-neutral-900 via-neutral-800 to-neutral-700 px-5 py-6 text-white shadow-lg md:px-8 md:py-8">
        <div class="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/5"></div>
        <div class="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div class="flex items-center gap-4">
            <div class="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white/10 md:h-24 md:w-24">
              <img v-if="coverImage" :src="coverImage" :alt="product.name" class="h-full w-full object-cover" width="96" height="96">
            </div>
            <div class="min-w-0">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-white/80">
                <icon :name="icons.photo" size="14"/>
                <span v-text="getNumber(pagination.total) + ' تصویر'"></span>
              </span>
              <h1 class="mt-2 text-lg font-extrabold leading-8 md:text-2xl" v-text="'گالری تصاویر ' + product.name"></h1>
              <p class="mt-1 text-xs leading-6 text-white/70 md:text-sm">
                تصاویر با کیفیت و جزئیات بیشتر از {{ product.name }} را در این گالری مشاهده کنید.
              </p>
            </div>
          </div>
          <inertia-link :href="productPath"
                        class="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-white px-4 py-3 text-sm font-bold text-neutral-900 transition hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white md:self-center">
            <icon :name="icons.back" size="18"/>
            <span>مشاهده و خرید محصول</span>
          </inertia-link>
        </div>
      </header>

      <template v-if="photos.length > 0">
        <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
          <button v-for="(photo, index) in photos" :key="photo.id" type="button"
                  class="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-neutral-200 text-right shadow-sm transition duration-300 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500"
                  :aria-label="'بزرگ‌نمایی تصویر ' + getNumber((pagination.page - 1) * pagination.perPage + index + 1) + ' ' + (photo.name || '')"
                  @click="openViewer(index)">
            <img :src="photo.normal" :alt="photo.alt || photo.name || product.name"
                 :loading="index < 4 ? 'eager' : 'lazy'" decoding="async"
                 :fetchpriority="index === 0 ? 'high' : undefined"
                 width="400" height="533"
                 class="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]">
            <span class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-black/70 via-black/20 to-transparent p-3 pt-10 opacity-90 transition group-hover:opacity-100">
              <span class="line-clamp-2 text-[11px] font-medium leading-5 text-white md:text-xs"
                    v-text="photo.name || photo.alt || ('تصویر ' + getNumber((pagination.page - 1) * pagination.perPage + index + 1))"></span>
            </span>
            <span class="pointer-events-none absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
              <icon :name="icons.zoom" size="16"/>
            </span>
          </button>
        </div>

        <nav v-if="pagination.lastPage > 1" aria-label="صفحه‌بندی گالری" class="mt-8 flex items-center justify-center gap-2">
          <inertia-link v-if="pagination.page > 1" :href="pageUrl(pagination.page - 1)"
                        class="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-100"
                        aria-label="صفحه قبلی">
            <icon :name="icons.right" size="20"/>
          </inertia-link>
          <inertia-link v-for="p in pageNumbers" :key="p" :href="pageUrl(p)"
                        :aria-current="p === pagination.page ? 'page' : undefined"
                        class="flex h-10 min-w-[40px] items-center justify-center rounded-xl border px-2 text-sm transition"
                        :class="p === pagination.page ? 'border-neutral-900 bg-neutral-900 font-bold text-white' : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100'"
                        v-text="getNumber(p)">
          </inertia-link>
          <inertia-link v-if="pagination.page < pagination.lastPage" :href="pageUrl(pagination.page + 1)"
                        class="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-100"
                        aria-label="صفحه بعدی">
            <icon :name="icons.left" size="20"/>
          </inertia-link>
        </nav>
      </template>
      <div v-else class="mt-6 rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center">
        <icon :name="icons.photo" class="mx-auto text-neutral-300" size="42"/>
        <p class="mt-3 text-sm font-bold text-neutral-700">هنوز تصویری برای گالری این محصول ثبت نشده است.</p>
        <inertia-link :href="productPath" class="mt-4 inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-neutral-800">
          <icon :name="icons.back" size="16"/>
          <span>بازگشت به صفحه محصول</span>
        </inertia-link>
      </div>
    </container>

    <gallery-viewer v-if="viewerOpen" :photos="photos" :start-index="viewerIndex"
                    :product-name="product.name" @close="viewerOpen = false"/>
  </div>
  <inertia-head>
    <title>{{ 'گالری تصاویر ' + product.name }}</title>
    <meta name="description" :content="metaDescription">
    <link rel="canonical" :href="canonicalUrl">
    <link v-if="photos[0]" rel="preload" as="image" :href="photos[0].large" fetchpriority="high">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Wallexy">
    <meta property="og:title" :content="'گالری تصاویر ' + product.name">
    <meta property="og:description" :content="metaDescription">
    <meta property="og:url" :content="canonicalUrl">
    <meta property="og:image" :content="ogImage">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:creator" content="wallexy">
    <meta name="twitter:title" :content="'گالری تصاویر ' + product.name">
    <meta name="twitter:description" :content="metaDescription">
    <meta name="twitter:image" :content="ogImage">
    <component is="script" type="application/ld+json">{{ jsonLd }}</component>
  </inertia-head>
</template>

<script>
import {
  mdiImageMultipleOutline, mdiArrowLeft, mdiChevronLeft, mdiChevronRight, mdiMagnifyPlusOutline
} from '@mdi/js'
import GalleryViewer from '@/components/product/gallery-viewer'

export default {
  components: {GalleryViewer},
  props: ['product', 'photos', 'pagination'],
  data() {
    return {
      viewerOpen: false,
      viewerIndex: 0,
      icons: {
        photo: mdiImageMultipleOutline,
        back: mdiArrowLeft,
        left: mdiChevronLeft,
        right: mdiChevronRight,
        zoom: mdiMagnifyPlusOutline,
      }
    }
  },
  computed: {
    slug() {
      return this.product.name.replace(/\s/g, '-')
    },
    productPath() {
      return '/product/' + this.product.id + '/' + this.slug
    },
    categoryPath() {
      return '/category/' + this.product.category.name.replace(/\s/g, '-')
    },
    canonicalUrl() {
      const base = 'https://wallexy.ir' + this.productPath + '/gallery'
      return this.pagination.page > 1 ? base + '?page=' + this.pagination.page : base
    },
    coverImage() {
      if (this.photos[0]) return this.photos[0].normal
      if (this.product.photo) return this.product.photo.normal
      return null
    },
    ogImage() {
      if (this.photos[0]) return this.photos[0].large
      if (this.product.photo) return this.product.photo.large
      return 'https://wallexy.ir/logo/logo.svg'
    },
    metaDescription() {
      const category = this.product.category ? ' در دسته ' + this.product.category.name : ''
      return 'گالری تصاویر ' + this.product.name + category + '؛ مشاهده ' + this.getNumber(this.pagination.total) +
        ' تصویر با کیفیت و جزئیات کامل از محصول در فروشگاه اینترنتی والکسی.'
    },
    pageNumbers() {
      const last = this.pagination.lastPage
      const current = this.pagination.page
      const start = Math.max(1, current - 2)
      const end = Math.min(last, start + 4)
      const pages = []
      for (let i = Math.max(1, end - 4); i <= end; i++) pages.push(i)
      return pages
    },
    jsonLd() {
      const itemList = this.photos.map((photo, index) => ({
        '@type': 'ListItem',
        position: (this.pagination.page - 1) * this.pagination.perPage + index + 1,
        item: {
          '@type': 'ImageObject',
          contentUrl: photo.large,
          thumbnailUrl: photo.small,
          caption: photo.name || photo.alt || this.product.name,
          name: photo.name || photo.alt || this.product.name,
        }
      }))
      const data = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ImageGallery',
            name: 'گالری تصاویر ' + this.product.name,
            description: this.metaDescription,
            url: this.canonicalUrl,
            about: {'@type': 'Product', name: this.product.name, url: 'https://wallexy.ir' + this.productPath},
            image: itemList,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              {'@type': 'ListItem', position: 1, name: 'خانه', item: 'https://wallexy.ir/'},
              ...(this.product.category ? [{
                '@type': 'ListItem', position: 2, name: this.product.category.name,
                item: 'https://wallexy.ir' + this.categoryPath
              }] : []),
              {
                '@type': 'ListItem', position: this.product.category ? 3 : 2,
                name: this.product.name, item: 'https://wallexy.ir' + this.productPath
              },
              {
                '@type': 'ListItem', position: this.product.category ? 4 : 3,
                name: 'گالری تصاویر', item: this.canonicalUrl
              },
            ]
          }
        ]
      }
      return JSON.stringify(data).replace(/</g, '\\u003c')
    }
  },
  methods: {
    openViewer(index) {
      this.viewerIndex = index
      this.viewerOpen = true
    },
    pageUrl(page) {
      return this.productPath + '/gallery' + (page > 1 ? '?page=' + page : '')
    }
  }
}
</script>
