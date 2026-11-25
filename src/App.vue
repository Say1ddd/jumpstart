<script setup lang="ts">
import type { StoredImage } from '@/types/background-preset.ts'
import { useIDBKeyval } from '@vueuse/integrations/useIDBKeyval'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import BackgroundModal from '@/components/Modal/BackgroundModal.vue'
import ModalComponent from '@/components/ModalComponent.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import useModal from '@/composables/useModal.ts'

/**
 const { isOverDropZone } = useDropZone(dropZoneRef, {
 onDrop,
 // specify the types of data to be received.
 dataTypes: ['image/jpeg'],
 // control multi-file drop
 multiple: true,
 // whether to prevent default behavior for unhandled events
 preventDefaultForUnhandled: false,
 })
 **/
const { toggleOpen, setComponent } = useModal()

const { data, isFinished, isSupported } = useIDBKeyval<StoredImage[]>('bg', [])

onMounted(() => {
  if (!isSupported.value) {
    // eslint-disable-next-line no-alert
    alert('IndexedDB are not supported in this browser! Some features may be unavailable.')
  }
})

const url = computed(() => {
  if (data.value[0]) {
    return URL.createObjectURL(data.value[0].file)
  }

  return 'nah bro'
})

const imageObject = [
  'none',
  'cover',
  'contain',
  'scale-down',
  'fill',
] as const

const imageObjectMap: Record<ImageObject, string> = {
  'none': 'object-none',
  'cover': 'object-cover',
  'contain': 'object-contain',
  'scale-down': 'object-scale-down',
  'fill': 'object-fill',
}

const imagePos = [
  'center',
  'top',
  'right',
  'bottom',
  'left',
] as const
type ImagePos = typeof imagePos[number]
type ImageObject = typeof imageObject[number]

const yAxis = ref<ImagePos | number>('center')
const xAxis = ref<ImagePos | number>('center')
const object = ref<ImageObject>('cover')

const yPos = computed(() => {
  if (typeof yAxis.value === 'number') {
    return `${yAxis.value}%`
  }
  return yAxis.value
})

const xPos = computed(() => {
  if (typeof xAxis.value === 'number') {
    return `${xAxis.value}%`
  }
  return xAxis.value
})

onUnmounted(() => {
  URL.revokeObjectURL(url.value)
})
</script>

<template>
  <img
    :src="url" alt="" class="opacity-25 h-full w-full pointer-events-none inset-0 fixed object-[var(--img-pos)]"
    :class="`${imageObjectMap[object]}`"
    :style="{
      '--img-pos': `${yPos} ${xPos}`,
    }"
  >
  <input id="" v-model.number="yAxis" type="range" name="" min="0" max="100">
  <input id="" v-model.number="xAxis" type="range" name="" min="0" max="100">
  <PrimaryButton class="flex items-center" @click="toggleOpen(); setComponent(BackgroundModal)">
    <span class="i-carbon-image text-xl" />
    <span>Configure theme</span>
  </PrimaryButton>
  <ul class="flex">
    <PrimaryButton v-for="pos in imagePos" :key="pos" @click="yAxis = pos">
      <span>{{ pos }}</span>
    </PrimaryButton>
  </ul>
  <ul class="flex">
    <PrimaryButton v-for="pos in imagePos" :key="pos" @click="xAxis = pos">
      <span>{{ pos }}</span>
    </PrimaryButton>
  </ul>
  <ul>
    <PrimaryButton v-for="obj in imageObject" :key="obj" @click="object = obj">
      <span>{{ obj }}</span>
    </PrimaryButton>
  </ul>
  <pre><code>{{ url }}</code></pre>
  <ModalComponent />
</template>
