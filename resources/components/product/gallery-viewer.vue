<template>
  <div ref="dialog" class="fixed inset-0 z-[200] flex flex-col bg-black/95 text-white select-none"
       role="dialog" aria-modal="true" :aria-label="'گالری تصاویر ' + productName">
    <div class="flex items-center justify-between px-4 py-3 md:px-6">
      <button ref="closeBtn" type="button" class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              aria-label="بستن گالری" @click="close">
        <icon :name="icons.close" size="24"/>
      </button>
      <div class="text-center">
        <span class="block text-xs text-white/60 md:text-sm" v-text="productName"></span>
        <span class="mt-0.5 block text-[11px] text-white/80" v-text="getNumber(index + 1) + ' از ' + getNumber(photos.length)"></span>
      </div>
      <button type="button" class="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              :aria-label="zoom ? 'بازگشت به اندازه عادی' : 'بزرگ‌نمایی تصویر'" @click="toggleZoom">
        <icon :name="zoom ? icons.zoomOut : icons.zoomIn" size="22"/>
      </button>
    </div>

    <div class="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 md:px-16"
         @touchstart.passive="touchStart" @touchend.passive="touchEnd">
      <button v-if="photos.length > 1" type="button"
              class="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 md:right-4"
              aria-label="تصویر قبلی" @click="prev">
        <icon :name="icons.right" size="26"/>
      </button>
      <button v-if="photos.length > 1" type="button"
              class="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 md:left-4"
              aria-label="تصویر بعدی" @click="next">
        <icon :name="icons.left" size="26"/>
      </button>
      <img :key="current.id" :src="current.large"
           :alt="current.alt || current.name || productName"
           :class="[zoom ? 'scale-[1.75] cursor-zoom-out' : 'cursor-zoom-in', 'max-h-full max-w-full object-contain transition-transform duration-200']"
           draggable="false" @click="toggleZoom">
    </div>

    <div class="border-t border-white/10 bg-black/60 px-3 py-3 md:px-6">
      <p v-if="current.name || current.alt" class="mb-2 text-center text-xs text-white/80 md:text-sm"
         v-text="current.name || current.alt"></p>
      <div ref="thumbs" class="flex gap-2 overflow-x-auto pb-1">
        <button v-for="(photo, i) in photos" :key="photo.id" :ref="'thumb' + i" type="button"
                class="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition md:h-16 md:w-16"
                :class="i === index ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100'"
                :aria-label="'نمایش تصویر ' + (i + 1)" :aria-current="i === index ? 'true' : undefined"
                @click="select(i)">
          <img :src="photo.small" :alt="photo.alt || photo.name || productName" class="h-full w-full object-cover" loading="lazy">
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import {
  mdiClose, mdiChevronLeft, mdiChevronRight, mdiMagnifyPlusOutline, mdiMagnifyMinusOutline
} from '@mdi/js'

export default {
  props: {
    photos: {type: Array, default: () => []},
    startIndex: {type: Number, default: 0},
    productName: {type: String, default: ''},
  },
  emits: ['close'],
  data() {
    return {
      index: 0,
      zoom: false,
      touchX: 0,
      touchY: 0,
      icons: {
        close: mdiClose,
        left: mdiChevronLeft,
        right: mdiChevronRight,
        zoomIn: mdiMagnifyPlusOutline,
        zoomOut: mdiMagnifyMinusOutline,
      }
    }
  },
  computed: {
    current() {
      return this.photos[this.index] || {}
    }
  },
  watch: {
    index() {
      this.zoom = false
      this.$nextTick(() => this.scrollThumbIntoView())
      this.preloadNeighbors()
    }
  },
  mounted() {
    this.index = Math.min(Math.max(0, this.startIndex), Math.max(0, this.photos.length - 1))
    this.previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', this.onKeydown)
    this.$nextTick(() => {
      if (this.$refs.closeBtn) this.$refs.closeBtn.focus()
      this.scrollThumbIntoView()
    })
    this.preloadNeighbors()
  },
  beforeUnmount() {
    document.body.style.overflow = this.previousOverflow || ''
    document.removeEventListener('keydown', this.onKeydown)
  },
  methods: {
    close() {
      this.$emit('close')
    },
    select(i) {
      this.index = i
    },
    next() {
      if (this.photos.length < 2) return
      this.index = (this.index + 1) % this.photos.length
    },
    prev() {
      if (this.photos.length < 2) return
      this.index = (this.index - 1 + this.photos.length) % this.photos.length
    },
    toggleZoom() {
      this.zoom = !this.zoom
    },
    onKeydown(e) {
      if (e.key === 'Escape') this.close()
      else if (e.key === 'ArrowLeft') this.next()
      else if (e.key === 'ArrowRight') this.prev()
      else if (e.key === 'Tab') this.trapFocus(e)
    },
    trapFocus(e) {
      const root = this.$refs.dialog
      if (!root) return
      const nodes = Array.from(root.querySelectorAll('button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])'))
        .filter(el => el.offsetParent !== null)
      if (nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    },
    scrollThumbIntoView() {
      const el = this.$refs['thumb' + this.index]
      const node = Array.isArray(el) ? el[0] : el
      if (node && node.scrollIntoView) {
        try {
          node.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'smooth'})
        } catch (e) {
          node.scrollIntoView()
        }
      }
    },
    preloadNeighbors() {
      if (this.photos.length < 2) return
      const ids = [(this.index + 1) % this.photos.length, (this.index - 1 + this.photos.length) % this.photos.length]
      ids.forEach(i => {
        const photo = this.photos[i]
        if (photo && photo.large) {
          const img = new Image()
          img.src = photo.large
        }
      })
    },
    touchStart(e) {
      this.touchX = e.changedTouches[0].clientX
      this.touchY = e.changedTouches[0].clientY
    },
    touchEnd(e) {
      const dx = e.changedTouches[0].clientX - this.touchX
      const dy = e.changedTouches[0].clientY - this.touchY
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return
      if (dx < 0) this.next()
      else this.prev()
    }
  }
}
</script>
