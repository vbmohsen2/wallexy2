<template>
  <div :class="bothFiles ? 'grid gap-5 lg:grid-cols-5 items-stretch' : 'grid gap-5'">
    <div v-if="hasVideo"
         :class="bothFiles ? 'lg:col-span-3' : ''"
         class="rounded-2xl overflow-hidden border border-neutral-200 bg-white shadow-sm flex flex-col">
      <div class="flex items-center justify-between px-4 py-3 bg-neutral-100 border-b border-neutral-200">
        <div class="flex items-center min-w-0">
          <span class="text-neutral-800 flex items-center"><icon :name="icons.video" size="20"/></span>
          <span class="pr-2 text-sm font-bold text-neutral-800">ویدیوی آلبوم</span>
        </div>
        <span v-if="media.aparat_url" class="text-[11px] text-neutral-500 truncate max-w-[55%] pr-2">آپارات</span>
        <span v-else-if="media.video_name" class="text-[11px] text-neutral-500 truncate max-w-[55%] pr-2" v-text="media.video_name"></span>
      </div>
      <div v-if="media.aparat_url" class="relative aspect-video bg-black overflow-hidden flex-1">
        <iframe :src="media.aparat_url"
                title="آپارات ویدیوی آلبوم"
                frameborder="0" scrolling="no" allowfullscreen allow="autoplay; fullscreen"
                class="absolute top-0 left-0 w-full h-full border-0"></iframe>
      </div>
      <div v-else class="relative aspect-video bg-black flex items-center justify-center overflow-hidden flex-1">
        <template v-if="!videoLoaded">
          <div class="absolute inset-0 bg-gradient-to-br from-neutral-700 via-neutral-900 to-black"></div>
          <div class="absolute inset-0 opacity-20"
               style="background-image: radial-gradient(circle at 25% 25%, #ffffff 0, transparent 45%), radial-gradient(circle at 75% 70%, #ffffff 0, transparent 40%)"></div>
          <button type="button" class="relative z-10 flex flex-col items-center justify-center px-4 py-6 text-center group"
                  @click="playVideo">
            <span class="h-16 w-16 rounded-full bg-white/95 text-neutral-900 flex items-center justify-center shadow-xl transition transform group-hover:scale-105 group-active:scale-95">
              <icon :name="icons.play" size="36"/>
            </span>
            <span class="mt-4 text-sm font-bold text-white">پخش ویدیوی آلبوم</span>
            <span class="mt-1 text-[11px] text-white/60">برای شروع پخش کلیک کنید؛ ویدیو قبل از آن بارگذاری نمی‌شود</span>
          </button>
        </template>
        <video v-else ref="video" :src="videoUrl" controls autoplay playsinline preload="metadata"
               class="w-full h-full object-contain bg-black"
               @waiting="loading = true" @playing="loading = false"
               @canplay="loading = false" @loadeddata="loading = false"
               @error="onVideoError"></video>
        <div v-if="loading" class="absolute inset-0 bg-black/35 flex items-center justify-center pointer-events-none">
          <span class="rounded-full bg-black/70 text-white text-xs px-4 py-2">در حال بارگذاری ویدیو...</span>
        </div>
      </div>
      <p v-if="videoError" class="px-4 py-2 text-xs text-rose-600 bg-rose-50 border-t border-rose-100">
        پخش ویدیو با مشکل مواجه شد. لطفاً صفحه را بازخوانی کرده و دوباره تلاش کنید.
      </p>
    </div>

    <div v-if="hasDocument"
         :class="bothFiles ? 'lg:col-span-2' : ''"
         class="rounded-2xl overflow-hidden border border-neutral-200 bg-white shadow-sm flex flex-col">
      <div class="p-5 flex items-start">
        <div :class="isPdf ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'"
             class="h-14 w-14 rounded-xl flex items-center justify-center shrink-0">
          <icon :name="documentIcon" size="32"/>
        </div>
        <div class="pr-4 min-w-0 flex-1">
          <div class="flex items-center flex-wrap">
            <h3 class="text-sm font-bold text-neutral-900" v-text="documentTitle"></h3>
            <span v-if="documentTypeLabel"
                  :class="isPdf ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-700'"
                  class="mr-2 rounded-full px-2 py-0.5 text-[10px] font-bold" v-text="documentTypeLabel"></span>
          </div>
          <p class="mt-2 text-xs text-neutral-600 truncate" :title="documentName" v-text="documentName"></p>
          <p v-if="documentMeta" class="mt-1 text-[11px] text-neutral-400" v-text="documentMeta"></p>
        </div>
      </div>
      <div class="mt-auto px-5 pb-5 pt-1">
        <a :href="documentUrl" :download="documentName" target="_blank" rel="noopener"
           class="flex items-center justify-center w-full rounded-xl bg-neutral-900 text-white py-3 text-sm font-bold hover:bg-neutral-800 transition transform active:scale-[0.99]">
          <icon :name="icons.download" size="20"/>
          <span class="pr-2">دانلود {{ isPdf ? 'فایل PDF' : 'فایل آلبوم' }}</span>
        </a>
        <p class="mt-2.5 text-[11px] text-neutral-400 text-center leading-5">
          فایل در صفحه جدید باز یا به‌صورت مستقیم دانلود می‌شود
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import {
  mdiPlay,
  mdiVideo,
  mdiDownloadOutline,
  mdiFilePdfBox,
  mdiFolderZipOutline,
  mdiFileDocumentOutline
} from '@mdi/js';

export default {
  props: {
    media: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      videoLoaded: false,
      loading: false,
      videoError: false,
      icons: {
        play: mdiPlay,
        video: mdiVideo,
        download: mdiDownloadOutline,
        pdf: mdiFilePdfBox,
        zip: mdiFolderZipOutline,
        file: mdiFileDocumentOutline
      }
    }
  },
  computed: {
    hasVideo() {
      return !!(this.media && (this.media.video || this.media.aparat_url))
    },
    hasDocument() {
      return !!(this.media && this.media.document)
    },
    bothFiles() {
      return this.hasVideo && this.hasDocument
    },
    videoUrl() {
      return this.media ? this.media.video : null
    },
    documentUrl() {
      return this.media ? this.media.document : null
    },
    documentName() {
      if (!this.media) return 'album-file'
      return this.media.document_name || ('album-file.' + (this.media.document_type || 'file'))
    },
    isPdf() {
      return this.documentTypeLabel === 'PDF'
    },
    documentTypeLabel() {
      if (!this.media) return ''
      const name = this.media.document_name || ''
      const url = this.media.document || ''
      const raw = this.media.document_type || name.split('.').pop() || url.split('.').pop() || ''
      return raw.toString().toLowerCase() === 'pdf' ? 'PDF' : (raw ? 'ZIP' : '')
    },
    documentIcon() {
      if (this.documentTypeLabel === 'PDF') return this.icons.pdf
      if (this.documentTypeLabel === 'ZIP') return this.icons.zip
      return this.icons.file
    },
    documentTitle() {
      if (this.documentTypeLabel === 'PDF') return 'فایل PDF آلبوم'
      if (this.documentTypeLabel === 'ZIP') return 'فایل فشرده آلبوم'
      return 'فایل آلبوم'
    },
    documentMeta() {
      if (!this.media) return ''
      const parts = []
      if (this.media.document_size) parts.push(this.formatSize(this.media.document_size))
      if (this.documentTypeLabel) parts.push(this.documentTypeLabel)
      return parts.join(' • ')
    }
  },
  methods: {
    formatSize(size) {
      const value = Number(size)
      if (!value) return ''
      if (value >= 1024 * 1024) {
        const mb = value / (1024 * 1024)
        return this.getNumber(mb >= 10 ? Math.round(mb) : mb.toFixed(1).replace(/\.0$/, '')) + ' مگابایت'
      }
      if (value >= 1024) return this.getNumber(Math.round(value / 1024)) + ' کیلوبایت'
      return this.getNumber(value) + ' بایت'
    },
    playVideo() {
      this.videoError = false
      this.loading = true
      this.videoLoaded = true
      this.$nextTick(() => {
        const video = this.$refs.video
        if (!video) return
        const result = video.play()
        if (result && result.catch) result.catch(() => { this.loading = false })
      })
    },
    onVideoError() {
      this.loading = false
      this.videoError = true
    }
  }
}
</script>
