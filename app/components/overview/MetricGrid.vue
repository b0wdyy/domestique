<script setup lang="ts">
defineProps<{
  metrics: Array<{
    label: string
    sub: string
    trend: string
    unit: string
    value: string
  }>
}>()
</script>

<template>
  <section aria-label="Kerncijfers" class="grid grid-cols-2 border-y border-rule lg:grid-cols-4">
    <article
      v-for="metric in metrics"
      :key="metric.label"
      class="flex min-w-0 flex-col gap-2.5 border-r border-rule px-4 py-5 first:pl-0 even:border-r-0 sm:px-7 sm:py-6 lg:even:border-r lg:last:border-r-0"
    >
      <span
        class="font-data text-[9px] tracking-[0.22em] text-dim uppercase sm:text-[10px] sm:tracking-[0.24em]"
      >
        {{ metric.label }}
      </span>
      <div class="flex min-w-0 items-baseline gap-2">
        <strong
          class="font-data text-[clamp(1.7rem,3.2vw,2.375rem)] font-light tracking-[-0.02em] text-[#ededf0] tabular-nums"
        >
          {{ metric.value }}
        </strong>
        <span class="truncate font-data text-[11px] text-muted sm:text-[13px]">{{
          metric.unit
        }}</span>
      </div>
      <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span class="font-data text-[10px] text-signal sm:text-[11px]">{{ metric.trend }}</span>
        <span class="text-[11px] text-dim sm:text-[11.5px]">{{ metric.sub }}</span>
      </div>
    </article>
  </section>
</template>
