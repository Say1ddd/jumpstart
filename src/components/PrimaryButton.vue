<script setup lang="ts">
const styles = {
  childrenStyles: '*:inline-block *:transition-transform *:last:origin-l active:*:last:scale-95',
  pseudoEl: 'before:(absolute inset-0 content-none bg-black flex items-center)',
}
</script>

<template>
  <button class="group px-3 py-2 border rounded-md gap-2 cursor-pointer" :class="`${styles.childrenStyles} ${styles.pseudoEl}`">
    <slot />
  </button>
</template>
