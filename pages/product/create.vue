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
        <gallery-uploader v-model="galleryFiles" :uploading="galleryUploading"/>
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
          <div v-if="media.video" class="mt-3 rounded-lg bg-neutral-100 px-3 py-2.5">
            <div class="flex items-center">
              <div class="min-w-0 flex-1">
                <span class="block text-xs text-neutral-800 truncate" v-text="media.video_name || 'ویدیوی آلبوم'"></span>
                <span v-if="media.video_size" class="block text-[11px] text-neutral-500 mt-1" v-text="formatSize(media.video_size)"></span>
              </div>
              <button type="button" class="mr-2 shrink-0 rounded-lg p-2 text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
                      :disabled="videoUploading" aria-label="حذف ویدیو" @click="deleteVideo">
                <icon :name="icons.deleteMedia" size="18"/>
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
            <icon :name="icons.upload" size="18"/>
            <span class="pr-2" v-text="media.video ? 'جایگزینی ویدیو' : 'انتخاب ویدیو'"></span>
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
          <div v-if="media.document" class="mt-3 rounded-lg bg-neutral-100 px-3 py-2.5">
            <div class="flex items-center">
              <div class="min-w-0 flex-1">
                <span class="block text-xs text-neutral-800 truncate" v-text="media.document_name || 'فایل آلبوم'"></span>
                <span class="block text-[11px] text-neutral-500 mt-1" v-text="documentMetaText"></span>
              </div>
              <button type="button" class="mr-2 shrink-0 rounded-lg p-2 text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
                      :disabled="documentUploading" aria-label="حذف فایل" @click="deleteDocument">
                <icon :name="icons.deleteMedia" size="18"/>
              </button>
            </div>
            <a :href="media.document" target="_blank" rel="noopener"
               class="mt-2 inline-block text-[11px] text-neutral-600 hover:text-neutral-900 underline underline-offset-2">
              مشاهده فایل فعلی
            </a>
          </div>
          <input ref="documentInput" class="hidden" type="file" accept=".pdf,.zip,application/pdf,application/zip" @change="uploadDocument($event)">
          <button type="button"
                  class="mt-3 w-full rounded-lg border border-neutral-300 py-2.5 text-sm flex items-center justify-center hover:bg-neutral-100 transition transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-wait"
                  :disabled="documentUploading" @click="chooseDocument">
            <icon :name="icons.upload" size="18"/>
            <span class="pr-2" v-text="media.document ? 'جایگزینی فایل' : 'انتخاب فایل PDF یا ZIP'"></span>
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
          <div v-if="media.aparat_url" class="mt-3 rounded-lg bg-neutral-100 px-3 py-2.5">
            <div class="flex items-center">
              <div class="min-w-0 flex-1">
                <span class="block text-xs text-neutral-800 truncate" v-text="media.aparat_url"></span>
              </div>
              <button type="button" class="mr-2 shrink-0 rounded-lg p-2 text-rose-600 hover:bg-rose-50 transition disabled:opacity-40"
                      :disabled="aparatDeleting" aria-label="حذف لینک آپارات" @click="deleteAparatUrl">
                <icon :name="icons.deleteMedia" size="18"/>
              </button>
            </div>
          </div>
          <w class="mt-3">
            <xinput v-model="media.aparat_url" :prepend-icon="icons.video" name="لینک آپارات"/>
          </w>
          <button type="button"
                  class="mt-3 w-full rounded-lg border border-neutral-300 py-2.5 text-sm flex items-center justify-center hover:bg-neutral-100 transition transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-wait"
                  :disabled="aparatSaving" @click="saveAparatUrl">
            <icon :name="icons.upload" size="18"/>
            <span class="pr-2" v-text="media.aparat_url ? 'جایگزینی ویدیو' : 'لینک ویدیوی آپارات'"></span>
          </button>
        </div>
      </w>
    </row>
    <btn class="mb-5 border-neutral-300 rounded-full border mt-3 mx-2" @click.native="makeProduct">ایجاد محصول</btn>
  </container>
  <xdialog v-model="aparatConfirmDialogModel">
    <div class="rounded-xl bg-white overflow-hidden max-w-screen-xs w-full">
      <row class="px-3 py-4 special">
        <div class="w-full">
          <span>با ذخیره لینک آپارات، ویدیوی آپلود شده فعلی حذف می‌شود.</span>
          <span class="mr-1" v-text="productName"></span>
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
    <title>ایجاد محصول</title>
  </inertia-head>
</template>
<script>
import {
  mdiPlusBoxOutline, mdiMinusBoxOutline,
  mdiVideo, mdiUpload, mdiTrashCanOutline,
  mdiFilePdfBox, mdiFolderZipOutline, mdiFileDocumentOutline
} from '@mdi/js'
import GalleryUploader from '@/components/admin/gallery-uploader'

export default {
  components: {GalleryUploader},
  data() {
    return {
      galleryFiles: [],
      galleryUploading: false,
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
      category: this.$page.props.category,
      features: [{value: ''}, {value: ''}, {value: ''}],
      headers: [
        {
          name: 'مشخصات کلی',
          values: [
            {key: 'برند', value: ''}, {key: 'کشور سازنده', value: 'چین'}, {key: 'جنس کاغذ', value: 'PVC'},
            {key: 'قابلیت شستشو', value: 'با دستمال مرطوب'}, {key: 'طول هر رول', value: '10 متر'}, {key: 'عرض هر رول', value: '53 سانتی متر'}
          ]
        },
        {name: 'مشخصات طرح', values: [{key: 'کاربری در محیط', value: ''},]}
      ],
      models: [{name: '', price: '', count: '', percent: '0'}],
      files: [],
      videoUploading: false,
      documentUploading: false,
      aparatSaving: false,
      aparatDeleting: false,
      aparatConfirmDialogModel: false,
      pendingAparatUrl: null,
      media: {
        video: null,
        videoFile: null,
        video_name: null,
        video_size: null,
        document: null,
        documentFile: null,
        document_name: null,
        document_size: null,
        document_type: null,
        aparat_url: null
      },
      icons: {
        plus: mdiPlusBoxOutline,
        minus: mdiMinusBoxOutline,
        video: mdiVideo,
        upload: mdiUpload,
        deleteMedia: mdiTrashCanOutline,
        filePdf: mdiFilePdfBox,
        fileZip: mdiFolderZipOutline,
        file: mdiFileDocumentOutline,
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
    revokeMediaUrl(key) {
      if (this.media[key] && this.media[key].startsWith('blob:')) {
        URL.revokeObjectURL(this.media[key])
      }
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
      this.revokeMediaUrl('video')
      this.media.videoFile = file
      this.media.video_name = file.name
      this.media.video_size = file.size
      this.media.video = URL.createObjectURL(file)
      this.media.aparat_url = null
      this.$store.dispatch('alerts/update', {message: 'ویدیوی آلبوم انتخاب شد و همراه محصول ذخیره می‌شود.', type: 'success'})
    },
    deleteVideo() {
      this.revokeMediaUrl('video')
      this.media.videoFile = null
      this.media.video = null
      this.media.video_name = null
      this.media.video_size = null
      this.$store.dispatch('alerts/update', {message: 'ویدیوی انتخاب‌شده حذف شد.', type: 'success'})
    },
    openVideo() {
      if (this.media.video) window.open(this.media.video, '_blank', 'noopener')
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
      this.revokeMediaUrl('document')
      this.media.documentFile = file
      this.media.document_name = file.name
      this.media.document_size = file.size
      this.media.document_type = ext
      this.media.document = URL.createObjectURL(file)
      this.$store.dispatch('alerts/update', {message: 'فایل آلبوم انتخاب شد و همراه محصول ذخیره می‌شود.', type: 'success'})
    },
    deleteDocument() {
      this.revokeMediaUrl('document')
      this.media.documentFile = null
      this.media.document = null
      this.media.document_name = null
      this.media.document_size = null
      this.media.document_type = null
      this.$store.dispatch('alerts/update', {message: 'فایل انتخاب‌شده حذف شد.', type: 'success'})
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
      const parsed = this.parseAparatUrl(this.media.aparat_url)
      if (!parsed) {
        return this.$store.dispatch('alerts/update', {message: 'لینک یا hash ویدیوی آپارات را وارد کنید.', type: 'warning'})
      }
      if (this.media.videoFile) {
        this.pendingAparatUrl = parsed
        this.aparatConfirmDialogModel = true
        return
      }
      this.media.aparat_url = parsed
      this.$store.dispatch('alerts/update', {message: 'لینک ویدیوی آپارات ثبت شد و همراه محصول ذخیره می‌شود.', type: 'success'})
    },
    deleteAparatUrl() {
      this.media.aparat_url = null
      this.$store.dispatch('alerts/update', {message: 'لینک ویدیوی آپارات حذف شد.', type: 'success'})
    },
    deleteVideoAndSaveAparat() {
      this.aparatConfirmDialogModel = false
      const parsed = this.pendingAparatUrl || this.parseAparatUrl(this.media.aparat_url)
      this.revokeMediaUrl('video')
      this.media.videoFile = null
      this.media.video = null
      this.media.video_name = null
      this.media.video_size = null
      this.media.aparat_url = parsed
      this.pendingAparatUrl = null
      this.$store.dispatch('alerts/update', {message: 'ویدیوی انتخاب‌شده حذف و لینک ویدیوی آپارات جایگزین شد.', type: 'success'})
    },
    keepVideo() {
      this.aparatConfirmDialogModel = false
      this.pendingAparatUrl = null
      this.$store.dispatch('alerts/update', {message: 'ویدیوی آپلودی نگه داشته شد.', type: 'warning'})
    },
    resetMedia() {
      this.revokeMediaUrl('video')
      this.revokeMediaUrl('document')
      this.media.video = null
      this.media.videoFile = null
      this.media.video_name = null
      this.media.video_size = null
      this.media.document = null
      this.media.documentFile = null
      this.media.document_name = null
      this.media.document_size = null
      this.media.document_type = null
      this.media.aparat_url = null
      this.pendingAparatUrl = null
    },
    makeProduct() {
      if (this.productName === '')
        return this.$store.dispatch('alerts/update', {message: 'فیلد نام نباید خالی باشد.', type: 'error'})
      if (this.headers[0].values[0].key !== 'برند')
        return this.$store.dispatch('alerts/update', {message: 'نام اولین مشخصه باید برند باشد.', type: 'error'})
      if (this.models[0].name === '' || this.models[0].count === '' || this.models[0].price === '')
        return this.$store.dispatch('alerts/update', {message: 'حداقل باید یکی از  فیلد های مدل ها کامل پر شود .', type: 'error'})
      if (this.headers[0].name === '' || this.headers[0].values[0].key === '' || this.headers[0].values[0].value === '')
        return this.$store.dispatch('alerts/update', {message: 'حداقل باید یکی از  فیلد های مشخصات کامل پر شود.', type: 'error'})
      if (this.files.length === 0) return this.$store.dispatch('alerts/update', {message: 'لطفا تعدای عکس انتخاب کنید', type: 'error'})
      window.progress.start()
      let photos = new FormData();
      Array.from(this.files).forEach(photo => photos.append('photos[]', photo))
      this.axios.post('/xproduct', {
        models: this.models,
        headers: this.headers,
        filters: this.filters,
        type: this.productType,
        code: this.productCode,
        codes: this.productCodes,
        price: this.price.toString(),
        price_status: this.priceStatus,
        category_id: parseInt(this.category),
        name: this.productName.trim(),
        normalized: this.productName.replace(/آ/g, 'ا'),
        features: this.features.filter(el => el.value !== '').map(filter => filter.value),
      }).then(async res => {
        if (res.status === 201) {
          try {
            await this.axios.post('/xproduct/' + res.data.id + '/' + 'photos', photos)
            if (this.galleryFiles.length > 0) {
              this.galleryUploading = true
              const galleryForm = new FormData()
              this.galleryFiles.forEach(item => {
                galleryForm.append('images[]', item.file)
                galleryForm.append('names[]', item.name)
                galleryForm.append('alts[]', item.alt)
              })
              await this.axios.post('/xproduct/' + res.data.id + '/gallery', galleryForm)
              this.galleryUploading = false
              this.galleryFiles.forEach(item => item.url && URL.revokeObjectURL(item.url))
              this.galleryFiles = []
            }
            if (this.media.videoFile) {
              const videoForm = new FormData()
              videoForm.append('video', this.media.videoFile)
              await this.axios.post('/xproduct/' + res.data.id + '/video', videoForm)
            }
            if (this.media.documentFile) {
              const documentForm = new FormData()
              documentForm.append('document', this.media.documentFile)
              await this.axios.post('/xproduct/' + res.data.id + '/document', documentForm)
            }
            if (this.media.aparat_url) {
              await this.axios.put('/xproduct/' + res.data.id + '/aparat-url', {aparat_url: this.media.aparat_url, delete_video: false})
            }
            this.productCode = ''
            this.models = [{model: '', price: '', count: '1000', percent: '0'}]
            this.features = [{value: ''}, {value: ''}, {value: ''}]
            this.headers.forEach(header => {
              header.values.forEach(data => data.value = '')
            })
            this.resetMedia()
            window.progress.done()
            window.open('/product/' + res.data.id + '/' + res.data.name.toString().replace(/\s/g, '-'), '_newtab')
          } catch (e) {
            this.galleryUploading = false
            window.progress.done()
            this.axios.delete('/xproduct/' + res.data.id)
            this.$store.dispatch('alerts/update', {message: 'لطفا بعدا تلاش کنید.', type: 'error'})
          }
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
    }
  },
  computed: {
    documentMediaIcon() {
      const type = (this.media.document_type || '').toString().toLowerCase()
      if (type === 'pdf') return this.icons.filePdf
      if (type === 'zip') return this.icons.fileZip
      return this.icons.file
    },
    documentMetaText() {
      const parts = []
      const size = this.formatSize(this.media.document_size)
      if (size) parts.push(size)
      if (this.media.document_type) parts.push(this.media.document_type.toString().toUpperCase())
      return parts.join(' • ')
    },
    price() {
      const calculate = Math.min(...this.models.map(model => model.price * (100 - model.percent) / 100))
      return Math.round(calculate / 1000) * 1000
    },
    filters() {
      let filters = ''
      this.headers.map(header => header.values.map(value => filters += value.key.replace(/\s/g, '-') + '_' + value.value.replace(/\s/g, '-') + ' '))
      return filters
    }
  }
}
</script>
