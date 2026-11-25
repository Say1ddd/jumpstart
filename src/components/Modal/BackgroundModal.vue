<script setup lang="ts">
import type { BackgroundFilter, StoredImage } from '@/types/background-preset.ts'
import type { ModalFilter } from '@/types/modal.ts'
import { useDropZone } from '@vueuse/core'
import { useIDBKeyval } from '@vueuse/integrations/useIDBKeyval'
import { computed, onUnmounted, ref, toRaw, useTemplateRef, watch } from 'vue'
import ModalContainer from '@/components/Modal/ModalContainer.vue'
import ModalFilterBadge from '@/components/Modal/ModalFilterBadge.vue'

const inputRef = useTemplateRef<HTMLInputElement>('inputRef')

const { isOverDropZone } = useDropZone(document, {
  onDrop,
  // specify the types of data to be received.
  dataTypes: ['image/jpeg', 'image/png'],
  // control multi-file drop
  multiple: true,
  // whether to prevent default behavior for unhandled events
  preventDefaultForUnhandled: false,
})

const { data: storedImages, set } = useIDBKeyval<StoredImage[]>('bg', [])

const filters: ModalFilter<BackgroundFilter>[] = [
  {
    label: 'qwd',
    icon: 'i-carbon-filter',
    value: 'google',
  },
  {
    label: 'qwd',
    icon: 'i-carbon-filter',
    value: 'unsplash',
  },
  {
    label: 'other',
    icon: '',
    value: 'other',
  },
]

const currentFilter = ref('')

function onDrop(file: File[] | null) {
  if (file)
    handleUpload(file)
}

async function handleUpload(param?: Event | File | File[]) {
  const target = param instanceof Event
    ? param.target as HTMLInputElement
    : undefined

  const files = param instanceof Event
    ? Array.from(target?.files ?? [])
    : param instanceof File
      ? [param]
      : param ?? []

  if (!files.length)
    return

  const existingImages = Array.isArray(storedImages.value)
    ? toRaw(storedImages.value)
    : []

  const newImages: StoredImage[] = files.map(file => ({
    id: crypto.randomUUID(),
    file,
    name: file.name,
    type: file.type,
    size: file.size,
    lastModified: file.lastModified,
  }))

  await set([
    ...existingImages,
    ...newImages,
  ])

  if (target)
    target.value = ''
}

async function deleteImage(id: string) {
  const raw = toRaw(storedImages.value)
  const updatedImages = raw.filter(image => image.id !== id)

  await set(updatedImages)
}

const imageUrls = ref<{
  id: string
  name: string
  url: string
}[]>([])

watch(
  storedImages,
  (images) => {
    imageUrls.value.forEach((image) => {
      URL.revokeObjectURL(image.url)
    })

    imageUrls.value = (images ?? []).map(image => ({
      id: image.id,
      name: image.name,
      url: URL.createObjectURL(image.file),
    }))
  },
  { immediate: true },
)

const dropzoneStyle = computed(() => {
  return isOverDropZone.value
    ? `bg-green-900/25 border-green-900`
    : `bg-transparent`
})
const uploadBtnStyle = computed(() => {
  return imageUrls.value.length > 0
    ? `col-span-1`
    : `col-span-2 lg:col-span-3 xl:col-span-5`
})

onUnmounted(() => {
  imageUrls.value.forEach((image) => {
    URL.revokeObjectURL(image.url)
  })
})
</script>

<template>
  <ModalContainer title="Set Background">
    <template #filter>
      <ModalFilterBadge v-model:filter="currentFilter" :filter-options="filters" />
    </template>

    <template #default>
      <ul class="gap-1 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" :class="imageUrls.length === 0 && `h-full`">
        <li class="border flex items-center justify-center" :class="`${uploadBtnStyle} ${dropzoneStyle}`" @click="inputRef?.click()">
          <input ref="inputRef" type="file" multiple inert class="hidden" @change="handleUpload">
          <button class="px-3 py-2 flex gap-2 items-center">
            <span class="i-carbon-add block" />
            <span>Upload an image/video</span>
          </button>
        </li>

        <li v-for="image in imageUrls" :key="image.id" class="border" @click="deleteImage(image.id)">
          <div class="bg-black flex col-span-1 aspect-[9/16] justify-center md:aspect-video">
            <img :src="image.url" alt="" class="h-full w-full object-cover">
          </div>
          <div class="px-2 truncate">
            {{ image.name }}
          </div>
        </li>
      </ul>
      <ul v-for="item in storedImages" :key="item.id">
        <li @click="deleteImage(item.id)">
          <pre>{{ item }}</pre>
        </li>
      </ul>
    </template>

    <template #action>
      <div>
        <span>metadata: Lorem ipsum dolor sit amet, consectetur adipisicing elit. Adipisci aspernatur eligendi esse est exercitationem expedita iste magnam minus nemo nulla, possimus provident quos rem repellendus repudiandae sequi totam vel vero?</span>
      </div>
    </template>
  </ModalContainer>
</template>
