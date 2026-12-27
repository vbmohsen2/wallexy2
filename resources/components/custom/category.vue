<template>
  <row :style="indent" class="px-3 bg-neutral-100 hover:bg-neutral-200 cursor-pointer transition duration-75">
    <icon v-if="category.children.length > 0" :class="{'rotate-[270deg]' : isOpen && category.children.length > 0}" :name="icons.chevron" class="-mt-1 transform" size="18"></icon>
    <icon v-else :name="icons.chevron" class="transform text-neutral-200" size="18"></icon>
    <div class="pr-2 py-4 flex items-center" @click="isOpen = !isOpen">
      <span class="rounded-full " v-text="getNumber(category.id)"></span>
      <span class="mx-1"><icon :name="icons.left" size="14"></icon></span>
      <span v-text="category.name"></span>
    </div>
    <space @click="isOpen = !isOpen"/>
    <div class="flex">
      <btn @click="openPriceDialog(category)">
        <icon :name="icons.price" size="20"/>
      </btn>
      <btn @click="openAddingDialog(category)">
        <icon :name="icons.plus" size="20"/>
      </btn>
      <btn @click="openEditingDialog(category)">
        <icon :name="icons.edit" size="20"/>
      </btn>
      <btn @click="openDeletingDialog(category)">
        <icon :name="icons.delete" size="20"/>
      </btn>
    </div>
  </row>
  <Expand>
    <row v-if="category.children && category.children.length > 0" v-show="isOpen">
      <w v-for="(child) in category.children" :key="child.id">
        <category :category="child" :depth="depth + 1" @update="$emit('update')"/>
      </w>
    </row>
  </Expand>
  <xdialog v-model="categoryAddingDialogModel">
    <div class="rounded-xl bg-white overflow-hidden max-w-screen-xs w-full">
      <row class="px-3 py-4 special">
        <div>
          <span> ایجاد دسته بندی </span>
          <span v-if="model.category !== ''">زیرمجموعه برای {{ model.category }}</span>
        </div>
      </row>
      <div class="max-h-[80vh] overflow-y-scroll">
        <row class="p-4 w-full">
          <w>
            <xinput v-model="model.name" :prepend-icon="icons.category" name="نام"/>
          </w>
          <w class="mt-4">
            <xinput v-model="model.price" :name="'قیمت ' + getPrice(model.price) + ' تومان'" :prepend-icon="icons.money"/>
          </w>
          <w class="mt-4">
            <xinput v-model="model.chip" :append-icon="icons.plus" :prepend-icon="icons.filter" name="فیلتر ها" @append="addChip" @keydown.enter="addChip"/>
          </w>
          <w class="py-4">
            <row>
              <div v-for="(chip , index) in model.chips" :key="chip.name" class="rounded-full bg-neutral-200 mb-2 ml-3 flex pr-3 pl-1 mb-2">
                <span class="flex pt-1.5">{{ chip.name }}</span>
                <btn @click="removeChip(index)">
                  <icon :name="icons.chipClose" label="Delete" size="20"/>
                </btn>
              </div>
            </row>
          </w>
        </row>
      </div>
      <row class="pb-3 px-2">
        <btn @click="closeAddingDialog">
          بستن
        </btn>
        <btn @click="makeCategory">
          ذخیره
        </btn>
      </row>
    </div>
  </xdialog>
  <xdialog v-model="categoryEditingDialogModel">
    <div class="rounded-xl bg-white overflow-hidden max-w-screen-xs w-full">
      <row class="px-3 py-4 special">
        <div class="w-full">
          <span>ویرایش دسته بندی </span>
          <span v-text="model.category"></span>
        </div>
      </row>
      <div class="max-h-[80vh] overflow-y-scroll">
        <row class="p-4 w-full">
          <w>
            <div class="special rounded-xl py-4 min-h-[100px] p-4" @click="showUpload">
              <div ref="img" class="flex"></div>
            </div>
            <input ref="upload" class="transform h-0 w-0" type="file" @change="upload($event)">
          </w>
          <w class="mt-4">
            <xinput v-model="model.name" :prepend-icon="icons.category" name="نام"/>
          </w>
          <w class="mt-4">
            <xinput v-model="model.price" :name="model.price ? 'قیمت ' + getPrice(model.price) + ' تومان' : 'قیمت'" :prepend-icon="icons.money"/>
          </w>
          <w class="mt-4">
            <xinput v-model="model.parent" :prepend-icon="icons.parent" name="دسته بندی مادر"/>
          </w>
          <w class="mt-4">
            <xinput v-model="model.chip" :append-icon="icons.plus" :prepend-icon="icons.filter" name="فیلتر ها" @append="addChip" @keydown.enter="addChip"/>
          </w>
          <w class="py-4">
            <row>
              <div v-for="(chip , index) in model.chips" :key="chip.name" class="rounded-full bg-neutral-200 mb-2 ml-3 flex pr-3 pl-1 mb-2">
                <span class="flex pt-1.5">{{ chip.name }}</span>
                <btn label="Delete" @click="removeChip(index)">
                  <icon :name="icons.chipClose" size="20"/>
                </btn>
              </div>
            </row>
          </w>
          <w class="mt-4">
            <div class="rounded-xl border border-neutral-200 p-3">
              <div class="flex items-center">
                <div class="h-10 w-10 rounded-lg bg-neutral-100 text-neutral-700 flex items-center justify-center shrink-0">
                  <icon :name="icons.video" size="22"/>
                </div>
                <div class="pr-3 min-w-0 flex-1">
                  <span class="block text-sm font-bold">ویدیوی آلبوم</span>
                  <span class="block text-[11px] text-neutral-500 mt-0.5">حداکثر ۲۰۰ مگابایت • mp4, webm, ogg</span>
                </div>
              </div>
              <div v-if="model.video" class="mt-3 rounded-lg bg-neutral-100 px-3 py-2.5">
                <div class="flex items-center">
                  <div class="min-w-0 flex-1">
                    <span class="block text-xs text-neutral-800 truncate" v-text="model.video_name || 'ویدیوی آلبوم'"></span>
                    <span v-if="model.video_size" class="block text-[11px] text-neutral-500 mt-1" v-text="formatSize(model.video_size)"></span>
                  </div>
                  <button type="button" class="mr-2 shrink-0 rounded-lg p-2 text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
                          :disabled="videoDeleting" aria-label="حذف ویدیو" @click="deleteVideo">
                    <icon :name="videoDeleting ? icons.loading : icons.deleteMedia" :class="{'animate-spin': videoDeleting}" size="18"/>
                  </button>
                </div>
                <button type="button" class="mt-2 text-[11px] text-neutral-600 hover:text-neutral-900 underline underline-offset-2"
                        @click="openVideo" :disabled="videoUploading">
                  مشاهده فایل فعلی
                </button>
              </div>
              <input ref="videoInput" class="hidden" type="file" accept="video/mp4,video/webm,video/ogg,.mp4,.webm,.ogg" @change="uploadVideo($event)">
              <button type="button"
                      class="mt-3 w-full rounded-lg border border-neutral-300 py-2.5 text-sm flex items-center justify-center hover:bg-neutral-100 transition transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-wait"
                      :disabled="videoUploading" @click="chooseVideo">
                <icon :name="videoUploading ? icons.loading : icons.upload" :class="{'animate-spin': videoUploading}" size="18"/>
                <span class="pr-2" v-text="videoUploading ? 'در حال آپلود ویدیو...' : (model.video ? 'جایگزینی ویدیو' : 'انتخاب ویدیو')"></span>
              </button>
            </div>
          </w>
          <w class="mt-3">
            <div class="rounded-xl border border-neutral-200 p-3">
              <div class="flex items-center">
                <div class="h-10 w-10 rounded-lg bg-neutral-100 text-neutral-700 flex items-center justify-center shrink-0">
                  <icon :name="documentMediaIcon" size="22"/>
                </div>
                <div class="pr-3 min-w-0 flex-1">
                  <span class="block text-sm font-bold">فایل PDF یا ZIP آلبوم</span>
                  <span class="block text-[11px] text-neutral-500 mt-0.5">حداکثر ۱۰۰ مگابایت • pdf, zip</span>
                </div>
              </div>
              <div v-if="model.document" class="mt-3 rounded-lg bg-neutral-100 px-3 py-2.5">
                <div class="flex items-center">
                  <div class="min-w-0 flex-1">
                    <span class="block text-xs text-neutral-800 truncate" v-text="model.document_name || 'فایل آلبوم'"></span>
                    <span class="block text-[11px] text-neutral-500 mt-1" v-text="documentMetaText"></span>
                  </div>
                  <button type="button" class="mr-2 shrink-0 rounded-lg p-2 text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
                          :disabled="documentDeleting" aria-label="حذف فایل" @click="deleteDocument">
                    <icon :name="documentDeleting ? icons.loading : icons.deleteMedia" :class="{'animate-spin': documentDeleting}" size="18"/>
                  </button>
                </div>
                <a :href="model.document" target="_blank" rel="noopener"
                   class="mt-2 inline-block text-[11px] text-neutral-600 hover:text-neutral-900 underline underline-offset-2">
                  مشاهده فایل فعلی
                </a>
              </div>
              <input ref="documentInput" class="hidden" type="file" accept=".pdf,.zip,application/pdf,application/zip" @change="uploadDocument($event)">
              <button type="button"
                      class="mt-3 w-full rounded-lg border border-neutral-300 py-2.5 text-sm flex items-center justify-center hover:bg-neutral-100 transition transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-wait"
                      :disabled="documentUploading" @click="chooseDocument">
                <icon :name="documentUploading ? icons.loading : icons.upload" :class="{'animate-spin': documentUploading}" size="18"/>
                <span class="pr-2" v-text="documentUploading ? 'در حال آپلود فایل...' : (model.document ? 'جایگزینی فایل' : 'انتخاب فایل PDF یا ZIP')"></span>
              </button>
            </div>
          </w>
          <w class="mt-3">
            <div class="rounded-xl border border-neutral-200 p-3">
              <div class="flex items-center">
                <div class="h-10 w-10 rounded-lg bg-neutral-100 text-neutral-700 flex items-center justify-center shrink-0">
                  <icon :name="icons.video" size="22"/>
                </div>
                <div class="pr-3 min-w-0 flex-1">
                  <span class="block text-sm font-bold">ویدیوی آپارات</span>
                  <span class="block text-[11px] text-neutral-500 mt-0.5">لینک یا hash ویدیو در آپارات</span>
                </div>
              </div>
              <div v-if="model.aparat_url" class="mt-3 rounded-lg bg-neutral-100 px-3 py-2.5">
                <div class="flex items-center">
                  <div class="min-w-0 flex-1">
                    <span class="block text-xs text-neutral-800 truncate" v-text="model.aparat_url"></span>
                  </div>
                  <button type="button" class="mr-2 shrink-0 rounded-lg p-2 text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
                      :disabled="aparatDeleting" aria-label="حذف لینک آپارات" @click="deleteAparatUrl">
                    <icon :name="aparatDeleting ? icons.loading : icons.deleteMedia" :class="{'animate-spin': aparatDeleting}" size="18"/>
                  </button>
                </div>
              </div>
              <w class="mt-3">
                <xinput v-model="model.aparat_url" :prepend-icon="icons.video" name="لینک آپارات"/>
              </w>
              <button type="button"
                      class="mt-3 w-full rounded-lg border border-neutral-300 py-2.5 text-sm flex items-center justify-center hover:bg-neutral-100 transition transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-wait"
                      :disabled="aparatSaving" @click="saveAparatUrl">
                <icon :name="aparatSaving ? icons.loading : icons.upload" :class="{'animate-spin': aparatSaving}" size="18"/>
                <span class="pr-2" v-text="aparatSaving ? 'در حال ذخیره لینک...' : (model.aparat_url ? 'جایگزینی ویدیو' : 'لینک ویدیوی آپارات')"></span>
              </button>
            </div>
          </w>
        </row>
      </div>
      <row class="pb-3 px-2">
        <btn @click="closeEditingDialog">
          بستن
        </btn>
        <btn @click="editCategory">
          ذخیره
        </btn>
      </row>
    </div>
  </xdialog>
  <xdialog v-model="categoryDeletingDialogModel">
    <div class="rounded-xl bg-white overflow-hidden max-w-screen-xs w-full">
      <row class="px-3 py-4 special">
        <div class="w-full">
          <span>حذف دسته بندی </span>
          <span class="mr-1" v-text="model.category"></span>
        </div>
      </row>
      <row class="py-3 px-2">
        <btn @click="closeDeletingDialog">
          بستن
        </btn>
        <btn @click="deleteCategory">
          حذف
        </btn>
      </row>
    </div>
  </xdialog>
  <xdialog v-model="categoryPriceDialogModel">
    <div class="rounded-xl bg-white overflow-hidden max-w-screen-xs w-full">
      <row class="px-3 py-4 special">
        <div class="w-full ">
          <span>تغییر قیمت دسته بندی </span>
          <span v-text="model.category"></span>
        </div>
      </row>
      <row class="p-3 ">
        <w class="mt-4">
          <xinput v-model="model.price" :prepend-icon="icons.price" name="قیمت"/>
        </w>
        <w class="mt-4">
          <xinput v-model="model.discount" :prepend-icon="icons.discount" name="تخفیف"/>
        </w>
      </row>
      <row class="py-3 px-2">
        <btn @click="closePriceDialog">
          بستن
        </btn>
        <btn @click="updatePrice">
          بروز کردن
        </btn>
      </row>
    </div>
  </xdialog>
  <xdialog v-model="aparatConfirmDialogModel">
    <div class="rounded-xl bg-white overflow-hidden max-w-screen-xs w-full">
      <row class="px-3 py-4 special">
        <div class="w-full">
          <span>با ذخیره لینک آپارات، ویدیوی آپلود شده فعلی حذف می‌شود.</span>
          <span class="mr-1" v-text="model.category"></span>
        </div>
      </row>
      <row class="py-3 px-2">
        <btn @click="keepVideo">
          نگه داشتن ویدیو
        </btn>
        <btn @click="deleteVideoAndSaveAparat">
          حذف ویدیو و ذخیره لینک
        </btn>
      </row>
    </div>
  </xdialog>
</template>

<script>
import {
  mdiAlertCircle, mdiArrowLeft, mdiCardTextOutline, mdiDelete, mdiChevronLeft, mdiMenuDown, mdiMenuLeft,
  mdiOpenInNew, mdiPencil, mdiPlusBoxOutline, mdiShape, mdiChartTimelineVariantShimmer, mdiCloseCircle, mdiPercent, mdiCash,
  mdiVideo, mdiUpload, mdiLoading, mdiTrashCanOutline, mdiFilePdfBox, mdiFolderZipOutline, mdiFileDocumentOutline
} from '@mdi/js'

import Expand from "@/transitions/expand";

export default {
  name: 'category',
  components: {Expand},
  props: {
    category: Object,
    depth: Number,
    last: Boolean
  },
  emits: ['update'],
  data() {
    return {
      photo: null,
      isOpen: false,
      loading: false,
      videoUploading: false,
      videoDeleting: false,
      documentUploading: false,
      documentDeleting: false,
      aparatSaving: false,
      aparatDeleting: false,
      aparatConfirmDialogModel: false,
      pendingAparatUrl: null,
      categories: [],
      increase: false,
      categoryPriceDialogModel: false,
      categoryAddingDialogModel: false,
      categoryEditingDialogModel: false,
      categoryDeletingDialogModel: false,
      model: {
        id: 0,
        chip: '',
        name: '',
        parent: 0,
        price: '0',
        percent: 0,
        discount: 0,
        category: '',
        video: null,
        video_name: null,
        video_size: null,
        document: null,
        document_name: null,
        document_size: null,
        document_type: null,
        aparat_url: null,
        chips: [{name: 'نوع طرح', values: []}, {name: 'رنگ طرح', values: []}, {name: 'رنگ زمینه', values: []}, {name: 'نوع کاربری', values: []}, {name: 'برند', values: []}]
      },
      icons: {
        plus: mdiPlusBoxOutline,
        openNew: mdiOpenInNew,
        delete: mdiDelete,
        open: mdiMenuDown,
        chevron: mdiChevronLeft,
        left: mdiArrowLeft,
        close: mdiMenuLeft,
        money: mdiCash,
        parent: mdiCash,
        chipClose: mdiCloseCircle,
        price: mdiChartTimelineVariantShimmer,
        edit: mdiPencil,
        category: mdiShape,
        discount: mdiPercent,
        alert: mdiAlertCircle,
        text: mdiCardTextOutline,
        video: mdiVideo,
        upload: mdiUpload,
        loading: mdiLoading,
        deleteMedia: mdiTrashCanOutline,
        filePdf: mdiFilePdfBox,
        fileZip: mdiFolderZipOutline,
        file: mdiFileDocumentOutline,
      }
    }
  },
  computed: {
    indent() {
      return {paddingRight: `${this.depth * 12}px`}
    },
    documentMediaIcon() {
      const type = (this.model.document_type || '').toString().toLowerCase()
      if (type === 'pdf') return this.icons.filePdf
      if (type === 'zip') return this.icons.fileZip
      return this.icons.file
    },
    documentMetaText() {
      const parts = []
      const size = this.formatSize(this.model.document_size)
      if (size) parts.push(size)
      if (this.model.document_type) parts.push(this.model.document_type.toString().toUpperCase())
      return parts.join(' • ')
    }
  },
  methods: {
    openAddingDialog(item) {
      this.model.parent = item.id
      this.model.category = item.name
      this.categoryAddingDialogModel = true
    },
    closeAddingDialog() {
      this.model.id = 0
      this.model.name = ''
      this.model.category = ''
      this.model.description = ''
      this.categoryAddingDialogModel = false
      this.model.chips = [{name: 'برند', values: []}]
    },
    makeCategory() {
      this.axios.post('/xcategory', {
        name: this.model.name,
        description: this.model.description,
        parent_id: this.model.parent,
        filters: this.model.chips,
        price: this.model.price
      }).then(() => {
        this.loading = false
        this.model.name = ''
        this.$emit('update')
        this.model.price = ''
        this.closeAddingDialog()
        this.model.description = ''
        this.model.chips = [{name: 'نوع طرح', values: []}, {name: 'رنگ طرح', values: []}, {name: 'رنگ زمینه', values: []}, {name: 'نوع کاربری', values: []}, {name: 'برند', values: []}]
        this.$store.dispatch('alerts/update', {message: 'دسته بندی ' + this.model.name + ' با موفقیت ایجاد شد.', type: 'success'})
      }).catch(err => {
        this.loading = false
        if (err.response.status === 422)
          this.$store.dispatch('alerts/update', {message: err.response.data.errors[0].message, type: 'warning'})
      })
    },
    openEditingDialog(item) {
      this.model.id = item.id
      this.model.name = item.name
      this.model.price = item.price
      this.model.chips = item.filters
      this.model.category = item.name
      this.model.parent = item.parent_id
      this.model.video = item.video || null
      this.model.video_name = item.video_name || null
      this.model.video_size = item.video_size || null
      this.model.document = item.document || null
      this.model.document_name = item.document_name || null
      this.model.document_size = item.document_size || null
      this.model.document_type = item.document_type || null
      this.model.aparat_url = item.aparat_url || null
      this.photo = null
      this.categoryEditingDialogModel = true
      this.model.description = item.description
    },
    closeEditingDialog() {
      this.model.id = 0
      this.model.name = ''
      this.model.parent = 0
      this.model.price = '0'
      this.model.category = ''
      this.model.description = ''
      this.model.video = null
      this.model.video_name = null
      this.model.video_size = null
      this.model.document = null
      this.model.document_name = null
      this.model.document_size = null
      this.model.document_type = null
      this.model.aparat_url = null
      this.photo = null
      this.categoryEditingDialogModel = false
      this.model.chips = [{name: 'نوع طرح', values: []}, {name: 'رنگ طرح', values: []}, {name: 'رنگ زمینه', values: []}, {name: 'نوع کاربری', values: []}, {name: 'برند', values: []}]
    },
    editCategory() {
      this.axios.put('/xcategory/' + this.model.id, {
        name: this.model.name,
        parent_id: this.model.parent,
        filters: this.model.chips,
        price: this.model.price
      }).then(async () => {
        this.$emit('update')
        if (this.photo) {
          let form = new FormData();
          form.append('photo', this.photo)
          await this.axios.post('/xcategory/' + this.model.id + '/photo', form)
        }
        this.$store.dispatch('alerts/update', {message: 'دسته بندی ' + this.model.category + ' با موفقیت ویرایش شد.', type: 'success'})
        this.closeEditingDialog()
      }).catch(err => (err.response.status === 422) && this.$store.dispatch('alerts/update', {message: err.response.data.errors[0].message, type: 'warning'})
      )
    },
    openDeletingDialog(item) {
      this.model.id = item.id
      this.model.category = item.name
      this.categoryDeletingDialogModel = true
    },
    closeDeletingDialog() {
      this.model.id = 0
      this.model.category = ''
      this.categoryDeletingDialogModel = false
    },
    deleteCategory() {
      this.axios.delete('xcategory/' + this.model.id)
        .then(() => {
          this.$emit('update')
          this.closeDeletingDialog()
          this.$store.dispatch('alerts/update', {message: 'دسته بندی ' + this.model.category + ' با موفقیت حذف شد.', type: 'success'})
        }).catch(err => {
        if (err.response.status === 403) this.$store.dispatch('alerts/update', {message: err.response.data, type: 'warning'})
        else this.$store.dispatch('alerts/update', {message: "مشکلی پیش آمده است , لطفا بعدا تلاش کنید", type: 'warning'})
      })
    },
    openPriceDialog(item) {
      this.model.id = item.id
      this.model.category = item.name
      this.categoryPriceDialogModel = true
    },
    closePriceDialog() {
      this.model.id = 0
      this.model.category = ''
      this.categoryPriceDialogModel = false
    },
    updatePrice() {
      this.axios.put('/admin/category/' + this.model.id, {price: this.model.price, discount: this.model.discount})
        .then(() => {
          this.$store.dispatch('notifications/update', {data: ['تغییر قیمت با موفقیت انجام شد.'], type: 'success'})
          this.closePriceDialog()
        }).catch(() => {
        this.$store.dispatch('notifications/update', {data: ['تغییر قیمت به فاک رفت'], type: 'error'})
      })
    },
    removeChip(index) {
      if (this.model.chips.length < 2) return
      this.model.chips.splice(index, 1)
    },
    addChip() {
      if (this.model.chip.length < 2) return
      if (this.model.chips.some(el => el.name === this.chip)) {
        this.chip = ''
        this.$store.dispatch('notifications/update', {data: ['این فیلتر قبلا اضافه شده است.'], type: 'error'})
        return
      }
      this.model.chips.push({name: this.model.chip, values: []})
      this.model.chip = ''
    },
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
    applyMedia(data) {
      this.model.video = data.video || null
      this.model.video_name = data.video_name || null
      this.model.video_size = data.video_size || null
      this.model.document = data.document || null
      this.model.document_name = data.document_name || null
      this.model.document_size = data.document_size || null
      this.model.document_type = data.document_type || null
      this.model.aparat_url = data.aparat_url || null
    },
    parseAparatUrl(raw) {
      const url = (raw || '').trim()
      if (!url) return ''
      // If it's already an embed URL, use as-is
      if (url.includes('/video/video/embed/videohash/') || url.includes('/video/embed/videohash/') || url.includes('vt/frame')) {
        return url
      }
      // Extract hash from common Aparat URL formats
      let hash = ''
      const patterns = [
        /\/v\/([^\/?\s]+)/i,          // https://www.aparat.com/v/abc123
        /\/video\/([^\/?\s]+)/i,      // https://www.aparat.com/video/abc123
        /\/videohash\/([^\/?\s]+)/i,  // .../videohash/abc123
        /\/([^\/?\s]+)\/?$/i          // .../abc123
      ]
      for (const p of patterns) {
        const match = url.match(p)
        if (match && match[1]) {
          hash = match[1]
          break
        }
      }
      if (!hash && /^[a-zA-Z0-9_-]+$/.test(url)) hash = url
      if (!hash) return url
      return 'https://www.aparat.com/video/video/embed/videohash/' + hash + '/vt/frame?titleShow=true'
    },
    saveAparatUrl() {
      const parsed = this.parseAparatUrl(this.model.aparat_url)
      if (!parsed) {
        return this.$store.dispatch('alerts/update', {message: 'لینک یا hash ویدیوی آپارات را وارد کنید.', type: 'warning'})
      }
      if (this.model.video) {
        this.pendingAparatUrl = parsed
        this.aparatConfirmDialogModel = true
        return
      }
      this.aparatSaving = true
      this.axios.put('/xcategory/' + this.model.id + '/aparat-url', {aparat_url: parsed, delete_video: false})
        .then(() => {
          this.model.aparat_url = parsed
          this.$emit('update')
          this.$store.dispatch('alerts/update', {message: 'لینک ویدیوی آپارات ذخیره شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است'), type: 'error'})
        }).finally(() => {
          this.aparatSaving = false
        })
    },
    deleteAparatUrl() {
      if (this.aparatDeleting) return
      this.aparatDeleting = true
      this.axios.put('/xcategory/' + this.model.id + '/aparat-url', {aparat_url: null})
        .then(() => {
          this.model.aparat_url = null
          this.$emit('update')
          this.$store.dispatch('alerts/update', {message: 'لینک ویدیوی آپارات حذف شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است'), type: 'error'})
        }).finally(() => {
          this.aparatDeleting = false
        })
    },
    deleteVideoAndSaveAparat() {
      this.aparatConfirmDialogModel = false
      const parsed = this.pendingAparatUrl || this.parseAparatUrl(this.model.aparat_url)
      this.aparatSaving = true
      this.axios.put('/xcategory/' + this.model.id + '/aparat-url', {aparat_url: parsed, delete_video: true})
        .then(() => {
          this.model.aparat_url = parsed
          this.model.video = null
          this.model.video_name = null
          this.model.video_size = null
          this.pendingAparatUrl = null
          this.$emit('update')
          this.$store.dispatch('alerts/update', {message: 'ویدیوی آپلود شده حذف و لینک ویدیوی آپارات جایگزین شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است'), type: 'error'})
        }).finally(() => {
          this.aparatSaving = false
        })
    },
    keepVideo() {
      this.aparatConfirmDialogModel = false
      this.pendingAparatUrl = null
      this.aparatSaving = false
      this.$store.dispatch('alerts/update', {message: 'ویدیوی آپلود شده نگه داشته شد.', type: 'warning'})
    },
    errorMessage(err, fallback) {
      if (err && err.response && err.response.data) {
        if (err.response.data.message) return err.response.data.message
        if (err.response.data.errors && err.response.data.errors.length > 0) return err.response.data.errors[0].message
      }
      return fallback
    },
    chooseVideo() {
      if (this.videoUploading) return
      this.$refs.videoInput.click()
    },
    uploadVideo(ev) {
      const file = ev.target.files[0]
      ev.target.value = ''
      if (!file) return
      const ext = file.name.split('.').pop().toLowerCase()
      if (!['mp4', 'webm', 'ogg'].includes(ext)) {
        return this.$store.dispatch('alerts/update', {message: 'فرمت فایل ویدیویی مجاز نیست. فرمت‌های مجاز: mp4, webm, ogg', type: 'error'})
      }
      if (file.size > 200 * 1024 * 1024) {
        return this.$store.dispatch('alerts/update', {message: 'حجم فایل ویدیویی نباید بیشتر از ۲۰۰ مگابایت باشد.', type: 'error'})
      }
      this.videoUploading = true
      if (window.progress) window.progress.start()
      const form = new FormData()
      form.append('video', file)
      this.axios.post('/xcategory/' + this.model.id + '/video', form)
        .then(res => {
          this.applyMedia(res.data)
          this.$emit('update')
          this.$store.dispatch('alerts/update', {message: 'ویدیوی آلبوم با موفقیت ذخیره شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است , لطفا بعدا تلاش کنید'), type: 'error'})
        }).finally(() => {
          this.videoUploading = false
          if (window.progress) window.progress.done()
        })
    },
    deleteVideo() {
      if (this.videoDeleting) return
      this.videoDeleting = true
      this.axios.delete('/xcategory/' + this.model.id + '/video')
        .then(res => {
          this.applyMedia(res.data)
          this.$emit('update')
          this.$store.dispatch('alerts/update', {message: 'ویدیوی آلبوم به طور کامل از دیسک حذف شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است , لطفا بعدا تلاش کنید'), type: 'error'})
        }).finally(() => {
          this.videoDeleting = false
        })
    },
    openVideo() {
      if (this.model.video) window.open(this.model.video, '_blank', 'noopener')
    },
    chooseDocument() {
      if (this.documentUploading) return
      this.$refs.documentInput.click()
    },
    uploadDocument(ev) {
      const file = ev.target.files[0]
      ev.target.value = ''
      if (!file) return
      const ext = file.name.split('.').pop().toLowerCase()
      if (!['pdf', 'zip'].includes(ext)) {
        return this.$store.dispatch('alerts/update', {message: 'فرمت فایل مجاز نیست. فرمت‌های مجاز: pdf, zip', type: 'error'})
      }
      if (file.size > 100 * 1024 * 1024) {
        return this.$store.dispatch('alerts/update', {message: 'حجم فایل نباید بیشتر از ۱۰۰ مگابایت باشد.', type: 'error'})
      }
      this.documentUploading = true
      if (window.progress) window.progress.start()
      const form = new FormData()
      form.append('document', file)
      this.axios.post('/xcategory/' + this.model.id + '/document', form)
        .then(res => {
          this.applyMedia(res.data)
          this.$emit('update')
          this.$store.dispatch('alerts/update', {message: 'فایل آلبوم با موفقیت ذخیره شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است , لطفا بعدا تلاش کنید'), type: 'error'})
        }).finally(() => {
          this.documentUploading = false
          if (window.progress) window.progress.done()
        })
    },
    deleteDocument() {
      if (this.documentDeleting) return
      this.documentDeleting = true
      this.axios.delete('/xcategory/' + this.model.id + '/document')
        .then(res => {
          this.applyMedia(res.data)
          this.$emit('update')
          this.$store.dispatch('alerts/update', {message: 'فایل آلبوم به طور کامل از دیسک حذف شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است , لطفا بعدا تلاش کنید'), type: 'error'})
        }).finally(() => {
          this.documentDeleting = false
        })
    },
    clearFiles() {
      this.photo = null;
      this.$refs.img.innerHTML = '';
    },
    showUpload() {
      this.$refs.upload.click()
    },
    upload(ev) {
      this.clearFiles();
      this.photo = ev.target.files[0];
      let fileReader = new FileReader()
      fileReader.onload = (evn) => {
        let image = new Image();
        image.title = evn.name;
        image.src = evn.target.result;
        this.$refs.img.appendChild(image);
      }
      fileReader.readAsDataURL(this.photo)
    }
  }
}
</script>
