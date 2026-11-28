<template>
  <slot/>
  <errors/>
</template>
<script>
import Errors from '@/components/custom/errors'

export default {
  components: {Errors}
}
</script>
