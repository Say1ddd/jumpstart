<script setup lang="ts">
import useModal from '@/composables/useModal.ts'

interface Prop {
  title?: string
}

const { title = 'Untitled modal' } = defineProps<Prop>()

const { isOpen } = useModal()
</script>

<template>
  <div class="text-black p-4 rounded-xl bg-white flex flex-col gap-4 h-[90vh] w-[90vw] overflow-x-hidden overflow-y-auto backdrop-blur-sm">
    <div class="text-3xl flex items-center justify-between">
      <h1>{{ title }}</h1>
      <div class="text-black flex items-center justify-center hover:bg-black/25">
        <button class="i-carbon-close cursor-pointer" @click="isOpen = false" />
      </div>
    </div>
    <hr>
    <div class="flex flex-col gap-3 h-full">
      <slot name="filter" />
      <div class="flex-1">
        <slot />
      </div>
      <slot name="action" />
    </div>
  </div>
</template>
