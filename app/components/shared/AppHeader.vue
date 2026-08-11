<script setup lang="ts">
const route = useRoute()

const isOverview = computed(() => route.path === '/')
const isActivity = computed(() => route.path.startsWith('/activities'))
</script>

<template>
  <header class="mx-auto max-w-[1560px] px-5 pt-5 sm:px-8 xl:px-12">
    <div class="grid min-h-9 grid-cols-[1fr_auto] items-start gap-5 lg:grid-cols-[1fr_auto_1fr]">
      <div class="flex min-w-0 items-baseline gap-4 pt-1 font-data uppercase">
        <span class="shrink-0 text-[11px] font-medium tracking-[0.22em] text-signal sm:text-xs">
          Marieke D.
        </span>
        <span class="hidden truncate text-[10px] tracking-[0.14em] text-dim md:inline">
          Ronde van Vlaanderen Gran Fondo · 256 km · 19 sep
        </span>
      </div>

      <nav aria-label="Hoofdnavigatie" class="flex items-start gap-6 sm:gap-9">
        <NuxtLink
          to="/"
          class="group flex flex-col items-center gap-2 pb-3 font-data text-[10px] tracking-[0.18em] uppercase sm:text-[11px]"
          :class="isOverview ? 'text-white' : 'text-dim hover:text-ink-soft'"
        >
          Overzicht
          <span
            class="h-px w-full transition-opacity"
            :class="
              isOverview
                ? 'bg-signal opacity-100 shadow-[0_0_8px_rgba(255,107,26,.9)]'
                : 'opacity-0'
            "
          />
        </NuxtLink>
        <NuxtLink
          to="/activities/ardennen-simulatie"
          class="group flex flex-col items-center gap-2 pb-3 font-data text-[10px] tracking-[0.18em] uppercase sm:text-[11px]"
          :class="isActivity ? 'text-white' : 'text-dim hover:text-ink-soft'"
        >
          Activiteit
          <span
            class="h-px w-full transition-opacity"
            :class="
              isActivity
                ? 'bg-signal opacity-100 shadow-[0_0_8px_rgba(255,107,26,.9)]'
                : 'opacity-0'
            "
          />
        </NuxtLink>
      </nav>

      <time
        datetime="2026-08-08"
        class="hidden justify-self-end pt-1 font-data text-[10px] tracking-[0.14em] text-dim uppercase lg:block xl:text-[11px]"
      >
        za 8 aug 2026
      </time>
    </div>
    <div class="h-px bg-rule" />
  </header>
</template>
