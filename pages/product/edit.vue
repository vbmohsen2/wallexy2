<template>
  <container class="border-neutral-300 border rounded-xl mt-4">
    <row class="px-2 mt-4 py-3 pt-6">
      <h2 class="text-lg w-full border-b border-neutral-300 pb-3">ایجاد محصول</h2>
    </row>
    <row class="mt-10">
      <w class="px-2" xl="4/6">
        <xinput v-model="productName" name="نام محصول"/>
      </w>
      <w class="px-2 mt-3 xl:mt-0" md="1/2" xl="1/6">
        <xinput v-model="productType" name="نوع"/>
      </w>
      <w class="px-2 mt-3 xl:mt-0" md="1/2" xl="1/6">
        <xinput v-model="productCode" name="کد"/>
      </w>
      <w class="px-2 mt-3">
        <xinput v-model="productCodes" name="مرتبط ها"/>
      </w>
    </row>
    <row class="mt-12 px-2">
      <h2 class="pt-0.5 text-lg">ویژگی ها</h2>
      <btn icon @click.native="addFeature">
        <icon :name="icons.plus" size="18"/>
      </btn>
    </row>
    <row>
      <w v-for="(feature , index) in features" :key="index+'feature'" class="px-2 mt-6" sm="1/3">
        <xinput v-model="feature.value" :append-icon="icons.minus" name="ویژگی" @append="removeFeature(index)"/>
      </w>
    </row>
    <row class="mt-12 px-2">
      <h2 class="pt-0.5 text-lg">مدل ها</h2>
      <btn icon @click.native="addType">
        <icon :name="icons.plus" size="18"/>
      </btn>
    </row>
    <row v-for="(type , index) in models" :key="index+'models'" class="relative mt-6">
      <w class="px-2 mt-3 lg:mt-0" lg="1/4" sm="1/2">
        <xinput v-model="type.name" name="مدل"></xinput>
      </w>
      <w class="px-2 mt-3 lg:mt-0" lg="1/4" sm="1/2">
        <xinput v-model="type.price" :name="type.price.length > 0 ? 'قیمت : ' + getPrice(type.price) + ' تومان': 'قیمت'"/>
      </w>
      <w class="px-2 mt-3 lg:mt-0" lg="1/4" sm="1/2">
        <xinput v-model.number="type.count" :name="type.count > 0 ? 'موجودی : ' + getNumber(type.count) + ' عدد': 'موجودی' " @appnd="removeType(index)"/>
      </w>
      <w class="px-2 mt-3 lg:mt-0" lg="1/4" sm="1/2">
        <xinput v-model.number="type.percent" :append-icon="icons.minus" :name="type.percent > 0 ? getNumber(type.percent) + ' درصد تخفیف' : 'تخفیف'" @append="removeType(index)"/>
      </w>
    </row>
    <row class="mt-12 px-2">
      <h2 class="pt-0.5 text-lg">وضعیت نمایش قیمت</h2>
    </row>
    <row class="mt-4 px-2">
      <w v-for="status in priceStatuses" :key="status.value" class="mt-3 sm:mt-0 px-2" sm="1/4">
        <div :class="priceStatus === status.value ? 'border-neutral-900 bg-neutral-100' : 'border-neutral-200 bg-white'"
             class="rounded-xl border-2 px-3 py-3 cursor-pointer text-sm font-bold text-center transition"
             @click="priceStatus = status.value">
          <span v-text="status.label"></span>
        </div>
      </w>
    </row>
    <p class="mb-0 mt-2 px-2 text-xs text-neutral-500">
      این حالت در بخش قیمت صفحه محصول نمایش داده می‌شود.
    </p>
    <row class="mt-12 px-2">
      <h2 class="pt-0.5 text-lg">مشخصات</h2>
      <btn icon @click.native="addHeader">
        <icon :name="icons.plus" size="18"/>
      </btn>
    </row>
    <row v-for="(header , infoId) in headers" :key="infoId+'headers'" class="px-2 mt-8">
      <w>
        <row class="relative">
          <xinput v-model="header.name" :append-icon="icons.plus" :prepend-icon="icons.minus" name="موضوع مشخصه ها" @append="addData(infoId)"
                  @prepend="removeHeader(infoId)"/>
        </row>
        <row v-for="(data , dataId) in header.values" :key="dataId+'datas'" class="-mx-2 relative mt-6">
          <w class="px-2 mt-3 lg:mt-0" sm="1/2">
            <xinput v-model="data.key" name="نام مشخصه"></xinput>
          </w>
          <w class="px-2 mt-3 lg:mt-0" sm="1/2">
            <xinput v-model="data.value" :append-icon="icons.minus" name="مقدار مشخصه" @append="removeData( infoId , dataId)"></xinput>
          </w>
        </row>
      </w>
    </row>
    <row class="mt-12 px-2">
      <h2 class="pt-0.5 text-lg">تصاویر</h2>
    </row>
    <row class="pa-10 mx-6 mb-6 justify-center">
      <div v-for="(photo , index) in product.photos" :key="photo.id" class="relative p-2 m-2 my-4">
        <btn class="text-rose-600 absolute left-1 top-2 z-10" icon @click.native="deletePhoto(photo.id , index)">
          <icon :name="icons.remove" size="20"></icon>
        </btn>
        <img :src="photo.normal" alt="Delete" class="rounded-xl w-32"/>
      </div>
    </row>
    <row class="px-2 mt-3">
      <w>
        <div class="bg-neutral-100 py-4 p-4 rounded-xl" @click="showUpload">
          <div ref="imgs" class="flex"></div>
        </div>
        <input ref="upload" class="transform h-0 w-0" multiple type="file" @change="upload($event)">
      </w>
    </row>
    <row class="mt-12 px-2">
      <h2 class="pt-0.5 text-lg">گالری تصاویر</h2>
      <span class="pr-2 pt-1 text-xs text-neutral-500">تصاویر گالری در صفحه اختصاصی گالری محصول نمایش داده می‌شوند.</span>
    </row>
    <row class="px-2 mt-4">
      <w>
        <div v-if="gallery.length > 0" class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <div v-for="(photo, index) in gallery" :key="photo.id"
               class="rounded-xl border border-neutral-200 bg-white p-3 transition"
               :class="{'ring-2 ring-neutral-300': dragIndex === index}"
               @dragover.prevent="onGalleryDragOver(index)"
               @drop.prevent="onGalleryDrop">
            <div class="flex gap-3">
              <div class="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                <img :src="photo.normal" :alt="photo.alt || photo.name" class="h-full w-full object-cover">
                <span class="absolute right-1 top-1 cursor-grab rounded bg-black/50 p-1 text-white" draggable="true"
                      title="جابجایی" @dragstart="onGalleryDragStart(index, $event)" @dragend="onGalleryDragEnd">
                  <icon :name="icons.drag" size="14"/>
                </span>
              </div>
              <div class="min-w-0 flex-1">
                <input v-model="photo.name" class="w-full rounded-lg border border-neutral-200 px-2 py-1.5 text-xs outline-none focus:border-neutral-400"
                       placeholder="نام تصویر" aria-label="نام تصویر" @blur="saveGalleryMeta(photo)">
                <input v-model="photo.alt" class="mt-2 w-full rounded-lg border border-neutral-200 px-2 py-1.5 text-xs outline-none focus:border-neutral-400"
                       placeholder="متن جایگزین (alt)" aria-label="متن جایگزین تصویر" @blur="saveGalleryMeta(photo)">
                <span v-if="photo._saving" class="mt-1 block text-[10px] text-neutral-400">در حال ذخیره...</span>
                <span v-else-if="photo._saved" class="mt-1 block text-[10px] text-emerald-600">ذخیره شد</span>
              </div>
              <div class="flex shrink-0 flex-col items-center gap-1">
                <button type="button" class="h-7 w-7 rounded-lg text-neutral-600 hover:bg-neutral-100 transition disabled:opacity-30"
                        :disabled="index === 0" aria-label="انتقال به قبل" @click="moveGallery(index, -1)">
                  <icon :name="icons.up" size="16"/>
                </button>
                <button type="button" class="h-7 w-7 rounded-lg text-neutral-600 hover:bg-neutral-100 transition disabled:opacity-30"
                        :disabled="index === gallery.length - 1" aria-label="انتقال به بعد" @click="moveGallery(index, 1)">
                  <icon :name="icons.down" size="16"/>
                </button>
                <button type="button" class="h-7 w-7 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                        aria-label="حذف تصویر گالری" @click="deleteGalleryPhoto(photo, index)">
                  <icon :name="icons.deleteMedia" size="16"/>
                </button>
              </div>
            </div>
          </div>
        </div>
        <p v-else class="rounded-xl border border-dashed border-neutral-200 px-4 py-5 text-center text-xs text-neutral-500">
          هنوز تصویری به گالری این محصول اضافه نشده است.
        </p>
        <div class="mt-4">
          <gallery-uploader v-model="galleryFiles" :uploading="galleryUploading"/>
        </div>
        <button v-if="galleryFiles.length > 0" type="button"
                class="mt-3 w-full rounded-lg bg-neutral-900 py-2.5 text-sm text-white flex items-center justify-center hover:bg-neutral-800 transition disabled:opacity-50"
                :disabled="galleryUploading" @click="uploadGalleryFiles">
          <icon :name="galleryUploading ? icons.loading : icons.upload" :class="{'animate-spin': galleryUploading}" size="18"/>
          <span class="pr-2" v-text="galleryUploading ? 'در حال آپلود تصاویر...' : 'آپلود تصاویر به گالری'"></span>
        </button>
      </w>
    </row>
    <row class="mt-12 px-2">
      <h2 class="pt-0.5 text-lg">ویدیو و فایل محصول</h2>
    </row>
    <row class="px-2">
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
          <div v-if="product.video" class="mt-3 rounded-lg bg-neutral-100 px-3 py-2.5">
            <div class="flex items-center">
              <div class="min-w-0 flex-1">
                <span class="block text-xs text-neutral-800 truncate" v-text="product.video_name || 'ویدیوی آلبوم'"></span>
                <span v-if="product.video_size" class="block text-[11px] text-neutral-500 mt-1" v-text="formatSize(product.video_size)"></span>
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
            <span class="pr-2" v-text="videoUploading ? 'در حال آپلود ویدیو...' : (product.video ? 'جایگزینی ویدیو' : 'انتخاب ویدیو')"></span>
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
          <div v-if="product.document" class="mt-3 rounded-lg bg-neutral-100 px-3 py-2.5">
            <div class="flex items-center">
              <div class="min-w-0 flex-1">
                <span class="block text-xs text-neutral-800 truncate" v-text="product.document_name || 'فایل آلبوم'"></span>
                <span class="block text-[11px] text-neutral-500 mt-1" v-text="documentMetaText"></span>
              </div>
              <button type="button" class="mr-2 shrink-0 rounded-lg p-2 text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
                      :disabled="documentDeleting" aria-label="حذف فایل" @click="deleteDocument">
                <icon :name="documentDeleting ? icons.loading : icons.deleteMedia" :class="{'animate-spin': documentDeleting}" size="18"/>
              </button>
            </div>
            <a :href="product.document" target="_blank" rel="noopener"
               class="mt-2 inline-block text-[11px] text-neutral-600 hover:text-neutral-900 underline underline-offset-2">
              مشاهده فایل فعلی
            </a>
          </div>
          <input ref="documentInput" class="hidden" type="file" accept=".pdf,.zip,application/pdf,application/zip" @change="uploadDocument($event)">
          <button type="button"
                  class="mt-3 w-full rounded-lg border border-neutral-300 py-2.5 text-sm flex items-center justify-center hover:bg-neutral-100 transition transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-wait"
                  :disabled="documentUploading" @click="chooseDocument">
            <icon :name="documentUploading ? icons.loading : icons.upload" :class="{'animate-spin': documentUploading}" size="18"/>
            <span class="pr-2" v-text="documentUploading ? 'در حال آپلود فایل...' : (product.document ? 'جایگزینی فایل' : 'انتخاب فایل PDF یا ZIP')"></span>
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
          <div v-if="product.aparat_url" class="mt-3 rounded-lg bg-neutral-100 px-3 py-2.5">
            <div class="flex items-center">
              <div class="min-w-0 flex-1">
                <span class="block text-xs text-neutral-800 truncate" v-text="product.aparat_url"></span>
              </div>
              <button type="button" class="mr-2 shrink-0 rounded-lg p-2 text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
                      :disabled="aparatDeleting" aria-label="حذف لینک آپارات" @click="deleteAparatUrl">
                <icon :name="aparatDeleting ? icons.loading : icons.deleteMedia" :class="{'animate-spin': aparatDeleting}" size="18"/>
              </button>
            </div>
          </div>
          <w class="mt-3">
            <xinput v-model="product.aparat_url" :prepend-icon="icons.video" name="لینک آپارات"/>
          </w>
          <button type="button"
                  class="mt-3 w-full rounded-lg border border-neutral-300 py-2.5 text-sm flex items-center justify-center hover:bg-neutral-100 transition transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-wait"
                  :disabled="aparatSaving" @click="saveAparatUrl">
            <icon :name="aparatSaving ? icons.loading : icons.upload" :class="{'animate-spin': aparatSaving}" size="18"/>
            <span class="pr-2" v-text="aparatSaving ? 'در حال ذخیره لینک...' : (product.aparat_url ? 'جایگزینی ویدیو' : 'لینک ویدیوی آپارات')"></span>
          </button>
        </div>
      </w>
    </row>
    <btn class="mb-5 border-neutral-500 rounded-xl border mt-3 mx-2" @click="editProduct">ویرایش محصول</btn>
  </container>
  <xdialog v-model="aparatConfirmDialogModel">
    <div class="rounded-xl bg-white overflow-hidden max-w-screen-xs w-full">
      <row class="px-3 py-4 special">
        <div class="w-full">
          <span>با ذخیره لینک آپارات، ویدیوی آپلود شده فعلی حذف می‌شود.</span>
          <span class="mr-1" v-text="product.name"></span>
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
  <inertia-head>
    <title>ویرایش محصول</title>
  </inertia-head>
</template>
<script>
import {
  mdiPlusBoxOutline, mdiMinusBoxOutline, mdiCloseCircle,
  mdiVideo, mdiUpload, mdiLoading, mdiTrashCanOutline,
  mdiFilePdfBox, mdiFolderZipOutline, mdiFileDocumentOutline,
  mdiDrag, mdiArrowUpBold, mdiArrowDownBold
} from '@mdi/js'
import GalleryUploader from '@/components/admin/gallery-uploader'

export default {
  components: {GalleryUploader},
  data() {
    return {
      files: [],
      gallery: this.$page.props.product.gallery || [],
      galleryFiles: [],
      galleryUploading: false,
      dragIndex: null,
      videoUploading: false,
      videoDeleting: false,
      documentUploading: false,
      documentDeleting: false,
      aparatSaving: false,
      aparatDeleting: false,
      aparatConfirmDialogModel: false,
      pendingAparatUrl: null,
      productName: '',
      productType: '',
      productCode: '',
      productCodes: '',
      priceStatus: 'price',
      priceStatuses: [
        {value: 'price', label: 'قیمت'},
        {value: 'inquiry', label: 'استعلام تلفنی'},
        {value: 'discontinued', label: 'عدم تولید'},
        {value: 'unavailable', label: 'ناموجود'}
      ],
      product: this.$page.props.product,
      features: [{value: ''}, {value: ''}, {value: ''}],
      headers: [{name: 'کلی', values: [{key: 'برند', value: ''}]}],
      models: [{name: '', price: '', count: '', percent: '0'}],
      icons: {
        remove: mdiCloseCircle,
        plus: mdiPlusBoxOutline,
        minus: mdiMinusBoxOutline,
        video: mdiVideo,
        upload: mdiUpload,
        loading: mdiLoading,
        deleteMedia: mdiTrashCanOutline,
        filePdf: mdiFilePdfBox,
        fileZip: mdiFolderZipOutline,
        file: mdiFileDocumentOutline,
        drag: mdiDrag,
        up: mdiArrowUpBold,
        down: mdiArrowDownBold,
      }
    }
  },
  methods: {
    removeFeature(index) {
      if (index === 0) return
      this.features.splice(index, 1)
    },
    addFeature() {
      this.features.push({value: ''})
    },
    addType() {
      this.models.push({name: '', price: '', count: '1000', percent: '0'})
    },
    removeType(index) {
      if (index === 0) return
      this.models.splice(index, 1)
    },
    addHeader() {
      this.headers.push({name: '', values: [{key: '', value: ''}]})
    },
    removeHeader(index) {
      if (index === 0) return
      this.headers.splice(index, 1)
    },
    addData(index) {
      this.headers[index].values.push({key: '', value: ''})
    },
    removeData(header, data) {
      if (data === 0) return
      this.headers[header].values.splice(data, 1)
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
    applyProductMedia(data) {
      this.product.video = data.video || null
      this.product.video_name = data.video_name || null
      this.product.video_size = data.video_size || null
      this.product.document = data.document || null
      this.product.document_name = data.document_name || null
      this.product.document_size = data.document_size || null
      this.product.document_type = data.document_type || null
      this.product.aparat_url = data.aparat_url || null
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
      this.axios.post('/xproduct/' + this.product.id + '/video', form)
        .then(res => {
          this.applyProductMedia(res.data)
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
      this.axios.delete('/xproduct/' + this.product.id + '/video')
        .then(res => {
          this.applyProductMedia(res.data)
          this.$store.dispatch('alerts/update', {message: 'ویدیوی آلبوم به طور کامل از دیسک حذف شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است , لطفا بعدا تلاش کنید'), type: 'error'})
        }).finally(() => {
          this.videoDeleting = false
        })
    },
    openVideo() {
      if (this.product.video) window.open(this.product.video, '_blank', 'noopener')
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
      this.axios.post('/xproduct/' + this.product.id + '/document', form)
        .then(res => {
          this.applyProductMedia(res.data)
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
      this.axios.delete('/xproduct/' + this.product.id + '/document')
        .then(res => {
          this.applyProductMedia(res.data)
          this.$store.dispatch('alerts/update', {message: 'فایل آلبوم به طور کامل از دیسک حذف شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است , لطفا بعدا تلاش کنید'), type: 'error'})
        }).finally(() => {
          this.documentDeleting = false
        })
    },
    parseAparatUrl(raw) {
      const url = (raw || '').trim()
      if (!url) return ''
      if (url.includes('/video/video/embed/videohash/') || url.includes('/video/embed/videohash/') || url.includes('vt/frame')) {
        return url
      }
      let hash = ''
      const patterns = [
        /\/v\/([^\/?\s]+)/i,
        /\/video\/([^\/?\s]+)/i,
        /\/videohash\/([^\/?\s]+)/i,
        /\/([^\/?\s]+)\/?$/i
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
      const parsed = this.parseAparatUrl(this.product.aparat_url)
      if (!parsed) {
        return this.$store.dispatch('alerts/update', {message: 'لینک یا hash ویدیوی آپارات را وارد کنید.', type: 'warning'})
      }
      if (this.product.video) {
        this.pendingAparatUrl = parsed
        this.aparatConfirmDialogModel = true
        return
      }
      this.aparatSaving = true
      this.axios.put('/xproduct/' + this.product.id + '/aparat-url', {aparat_url: parsed, delete_video: false})
        .then(() => {
          this.product.aparat_url = parsed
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
      this.axios.put('/xproduct/' + this.product.id + '/aparat-url', {aparat_url: null})
        .then(() => {
          this.product.aparat_url = null
          this.$store.dispatch('alerts/update', {message: 'لینک ویدیوی آپارات حذف شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'مشکلی پیش آمده است'), type: 'error'})
        }).finally(() => {
          this.aparatDeleting = false
        })
    },
    deleteVideoAndSaveAparat() {
      this.aparatConfirmDialogModel = false
      const parsed = this.pendingAparatUrl || this.parseAparatUrl(this.product.aparat_url)
      this.aparatSaving = true
      this.axios.put('/xproduct/' + this.product.id + '/aparat-url', {aparat_url: parsed, delete_video: true})
        .then(() => {
          this.product.aparat_url = parsed
          this.product.video = null
          this.product.video_name = null
          this.product.video_size = null
          this.pendingAparatUrl = null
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
    editProduct() {
      if (this.productName === '')
        return this.$store.dispatch('alerts/update', {message: 'فیلد نام نباید خالی باشد.', type: 'error'})
      if (this.headers[0].values[0].key !== 'برند')
        return this.$store.dispatch('alerts/update', {message: 'نام اولین مشخصه باید برند باشد.', type: 'error'})
      if (this.models[0].name === '' || this.models[0].count === '' || this.models[0].price === '')
        return this.$store.dispatch('alerts/update', {message: 'حداقل باید یکی از  فیلد های مدل ها کامل پر شود .', type: 'error'})
      if (this.headers[0].name === '' || this.headers[0].values[0].key === '' || this.headers[0].values[0].value === '')
        return this.$store.dispatch('alerts/update', {message: 'حداقل باید یکی از  فیلد های مشخصات کامل پر شود.', type: 'error'})
      if (this.models.filter(model => isFinite(parseInt(model.price))).length === 0)
        return this.$store.dispatch('alerts/update', {message: 'اشک انگلیسی بنویس', type: 'error'})
      window.progress.start()
      let photos = new FormData();
      Array.from(this.files).forEach(photo => photos.append('photos[]', photo))
      this.axios.put('/xproduct/' + this.product.id, {
        models: this.models,
        headers: this.headers,
        filters: this.filters,
        type: this.productType,
        code: this.productCode,
        codes: this.productCodes,
        price: this.price.toString(),
        price_status: this.priceStatus,
        name: this.productName.trim(),
        category_id: this.product.category_id,
        normalized: this.productName.replace(/آ/g, 'ا'),
        features: this.features.filter(el => el.value !== '').map(filter => filter.value),
      }).then(res => {
        if (res.status === 200) {
          this.axios.post('/xproduct/' + this.product.id + '/' + 'photos', photos)
              .then(() => {
                window.progress.done()
                this.$inertia.visit('/product/' + this.product.id + '/' + this.product.name.replace(/\s/g, '-'))
              }).catch(() => {
            window.progress.done()
            this.$store.dispatch('alerts/update', {message: 'لطفا بعدا تلاش کنید.', type: 'error'})
          })
        }
      }).catch(err => {
        window.progress.done()
        if (err.response.status === 422) this.$store.dispatch('alerts/update', {message: err.response.data.errors[0].message, type: 'error'})
        else this.$store.dispatch('alerts/update', {message: 'لطفا بعدا تلاش کنید.', type: 'error'})
      })
    },
    showUpload() {
      this.$refs.upload.click()
    },
    upload(ev) {
      this.clearFiles()
      this.files = ev.target.files
      Array.from(this.files).forEach(file => {
        let fileReader = new FileReader()
        fileReader.onload = (ev) => {
          let image = new Image()
          image.height = 100
          image.width = 100
          image.style.marginLeft = '8px'
          image.classList.add('mt-4')
          image.classList.add('mb-3')
          image.style.borderRadius = '8px'
          image.title = file.name
          image.src = ev.target.result
          this.$refs.imgs.appendChild(image)
        }
        fileReader.readAsDataURL(file)
      })
    },
    clearFiles() {
      this.files = []
      this.$refs.imgs.innerHTML = ''
    },
    uploadGalleryFiles() {
      if (this.galleryFiles.length === 0 || this.galleryUploading) return
      this.galleryUploading = true
      if (window.progress) window.progress.start()
      const form = new FormData()
      this.galleryFiles.forEach(item => {
        form.append('images[]', item.file)
        form.append('names[]', item.name)
        form.append('alts[]', item.alt)
      })
      this.axios.post('/xproduct/' + this.product.id + '/gallery', form)
        .then(res => {
          this.gallery = res.data
          this.galleryFiles.forEach(item => item.url && URL.revokeObjectURL(item.url))
          this.galleryFiles = []
          this.$store.dispatch('alerts/update', {message: 'تصاویر گالری با موفقیت آپلود شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'آپلود تصاویر گالری با خطا مواجه شد.'), type: 'error'})
        }).finally(() => {
          this.galleryUploading = false
          if (window.progress) window.progress.done()
        })
    },
    saveGalleryMeta(photo) {
      if (photo._saving) return
      const name = (photo.name || '').trim()
      const alt = (photo.alt || '').trim()
      if (!name && !alt) return
      photo._saving = true
      photo._saved = false
      this.axios.put('/xproduct/' + this.product.id + '/gallery/' + photo.id, {name, alt})
        .then(res => {
          photo.name = res.data.name
          photo.alt = res.data.alt
          photo._saved = true
          setTimeout(() => { photo._saved = false }, 1800)
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'ذخیره اطلاعات تصویر گالری با خطا مواجه شد.'), type: 'error'})
        }).finally(() => {
          photo._saving = false
        })
    },
    deleteGalleryPhoto(photo, index) {
      this.axios.delete('/xproduct/' + this.product.id + '/gallery/' + photo.id)
        .then(() => {
          this.gallery.splice(index, 1)
          this.$store.dispatch('alerts/update', {message: 'تصویر از گالری حذف شد.', type: 'success'})
        }).catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'حذف تصویر گالری با خطا مواجه شد.'), type: 'error'})
        })
    },
    moveGallery(index, direction) {
      const target = index + direction
      if (target < 0 || target >= this.gallery.length) return
      const list = [...this.gallery]
      const item = list.splice(index, 1)[0]
      list.splice(target, 0, item)
      this.gallery = list
      this.saveGalleryOrder()
    },
    saveGalleryOrder() {
      const ids = this.gallery.map(photo => photo.id)
      this.axios.put('/xproduct/' + this.product.id + '/gallery/order', {ids})
        .catch(err => {
          this.$store.dispatch('alerts/update', {message: this.errorMessage(err, 'ذخیره ترتیب تصاویر گالری با خطا مواجه شد.'), type: 'error'})
        })
    },
    onGalleryDragStart(index, event) {
      this.dragIndex = index
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', String(index))
    },
    onGalleryDragOver(index) {
      if (this.dragIndex === null || this.dragIndex === index) return
      const list = [...this.gallery]
      const item = list.splice(this.dragIndex, 1)[0]
      list.splice(index, 0, item)
      this.gallery = list
      this.dragIndex = index
    },
    onGalleryDrop() {
      if (this.dragIndex === null) return
      this.dragIndex = null
      this.saveGalleryOrder()
    },
    onGalleryDragEnd() {
      this.dragIndex = null
    },
    deletePhoto(id, index) {
      this.axios.delete('/xproduct/' + this.product.id + '/photos/' + id)
          .then(res => {
            res.status === 200 && this.$store.dispatch('notifications/update', {data: ['عکس با موفقیت پاک شد.'], type: 'success'})
            this.product.photos.splice(index, 1);
          }).catch(() => this.$store.dispatch('notifications/update', {data: ['مشکلی پیش آمده است , ما در حال رفع مشکل هستیم , لطفا صبور باشید .'], type: 'error'}))
    },
  },
  mounted() {
    this.models = this.product.models;
    this.headers = this.product.headers;
    this.productName = this.product.name;
    this.productType = this.product.type;
    this.productCode = this.product.code;
    this.productCodes = this.product.codes
    this.priceStatus = this.product.price_status || 'price'
    this.features = this.product.features.map(feature => {
      return {value: feature}
    });
  },
  computed: {
    documentMediaIcon() {
      const type = (this.product.document_type || '').toString().toLowerCase()
      if (type === 'pdf') return this.icons.filePdf
      if (type === 'zip') return this.icons.fileZip
      return this.icons.file
    },
    documentMetaText() {
      const parts = []
      const size = this.formatSize(this.product.document_size)
      if (size) parts.push(size)
      if (this.product.document_type) parts.push(this.product.document_type.toString().toUpperCase())
      return parts.join(' • ')
    },
    price() {
      const calculate = Math.min(...this.models.map(model => model.price * (100 - model.percent) / 100))
      return this.models.find(model => model.count > 0) ? Math.round(calculate / 1000) * 1000 : 0
    },
    filters() {
      let filters = ''
      this.headers.map(header => header.values.map(value => filters += value.key.replace(/\s/g, '-') + '_' + value.value.replace(/\s/g, '-') + ' '))
      return filters
    }
  }
}
</script>
