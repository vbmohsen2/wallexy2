<template>
  <div>
    <div
      class="rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 text-center transition hover:border-neutral-400 cursor-pointer"
      :class="{'opacity-60 pointer-events-none': uploading}"
      @click="choose"
      @dragover.prevent
      @drop.prevent="onDrop">
      <icon :name="icons.upload" class="mx-auto text-neutral-500" size="28"/>
      <p class="mt-2 text-sm font-bold text-neutral-700">افزودن تصویر به گالری</p>
      <p class="mt-1 text-[11px] text-neutral-500">کلیک کنید یا فایل‌ها را اینجا رها کنید • jpg, png, webp • حداکثر ۱۲ مگابایت</p>
      <input ref="input" class="hidden" type="file" multiple accept="image/jpeg,image/png,image/webp" @change="onChange">
    </div>
    <div v-if="modelValue.length > 0" class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <div v-for="(item, index) in modelValue" :key="item.key" class="rounded-xl border border-neutral-200 bg-white p-3">
        <div class="flex gap-3">
          <img :src="item.url" :alt="item.alt || item.name" class="h-20 w-20 shrink-0 rounded-lg object-cover bg-neutral-100">
          <div class="min-w-0 flex-1">
            <input v-model="item.name" class="w-full rounded-lg border border-neutral-200 px-2 py-1.5 text-xs outline-none focus:border-neutral-400" placeholder="نام تصویر" aria-label="نام تصویر" @input="emitValue">
            <input v-model="item.alt" class="mt-2 w-full rounded-lg border border-neutral-200 px-2 py-1.5 text-xs outline-none focus:border-neutral-400" placeholder="متن جایگزین (alt)" aria-label="متن جایگزین تصویر" @input="emitValue">
          </div>
          <button type="button" class="h-8 w-8 shrink-0 rounded-lg text-rose-600 hover:bg-rose-50 transition" aria-label="حذف تصویر" @click="remove(index)">
            <icon :name="icons.remove" size="18"/>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import {mdiUpload, mdiCloseCircle} from '@mdi/js'

export default {
  props: {
    modelValue: {type: Array, default: () => []},
    uploading: {type: Boolean, default: false},
  },
  emits: ['update:modelValue'],
  data() {
    return {
      icons: {upload: mdiUpload, remove: mdiCloseCircle}
    }
  },
  methods: {
    choose() {
      if (this.uploading) return
      this.$refs.input.click()
    },
    onChange(ev) {
      this.addFiles(ev.target.files)
      ev.target.value = ''
    },
    onDrop(ev) {
      if (this.uploading) return
      this.addFiles(ev.dataTransfer.files)
    },
    addFiles(fileList) {
      const allowed = ['jpg', 'jpeg', 'png', 'webp']
      const items = []
      for (const file of Array.from(fileList || [])) {
        const ext = (file.name.split('.').pop() || '').toLowerCase()
        if (!allowed.includes(ext)) {
          this.$store.dispatch('alerts/update', {message: 'فرمت تصویر مجاز نیست. فرمت‌های مجاز: jpg, jpeg, png, webp', type: 'error'})
          continue
        }
        if (file.size > 12 * 1024 * 1024) {
          this.$store.dispatch('alerts/update', {message: 'حجم هر تصویر گالری نباید بیشتر از ۱۲ مگابایت باشد.', type: 'error'})
          continue
        }
        const base = file.name.replace(/\.[^.]+$/, '').trim()
        items.push({
          key: Date.now() + '-' + Math.random().toString(36).slice(2, 8),
          file,
          url: URL.createObjectURL(file),
          name: base,
          alt: base,
        })
      }
      if (items.length > 0) this.emitValue([...this.modelValue, ...items])
    },
    remove(index) {
      const next = [...this.modelValue]
      const removed = next.splice(index, 1)[0]
      if (removed && removed.url) URL.revokeObjectURL(removed.url)
      this.emitValue(next)
    },
    emitValue(list) {
      this.$emit('update:modelValue', list)
    },
  },
  beforeUnmount() {
    this.modelValue.forEach(item => item.url && URL.revokeObjectURL(item.url))
  }
}
</script>
