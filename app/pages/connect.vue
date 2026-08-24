<script setup lang="ts">
definePageMeta({ layout: false })

useSeoMeta({
  description: 'Verbind Strava om je trainingsdata in Domestique te laden.',
  title: 'Verbind Strava · Domestique',
})
</script>

<template>
  <main
    class="flex min-h-screen min-w-0 items-start justify-center bg-canvas px-5 py-12 text-ink md:min-w-[1320px] md:items-center md:px-12 md:py-0"
  >
    <div
      class="grid w-full max-w-[1560px] grid-cols-1 items-center gap-12 md:grid-cols-[minmax(0,1fr)_520px] md:gap-[120px]"
    >
      <SharedDisconnectedChart class="order-2 md:order-none" />

      <section class="order-1 flex flex-col md:order-none" aria-labelledby="connect-title">
        <span class="font-data text-[11px] tracking-[0.24em] text-signal uppercase"
          >Niet verbonden</span
        >
        <h1
          id="connect-title"
          class="mt-4.5 max-w-[520px] text-pretty font-sans text-[32px] leading-[1.15] font-light tracking-[-0.02em] text-[#f2f2f5] md:text-[38px]"
        >
          Verbind je Strava-account om je trainingsdata te laden.
        </h1>

        <p class="mt-4 max-w-[420px] text-pretty font-sans text-sm leading-[1.65] text-muted">
          Dit dashboard rekent zelf niets uit zonder bron: CTL, ATL, vorm en TSS worden berekend uit
          je Strava-activiteiten met vermogensdata.
        </p>

        <div class="mt-9.5 flex flex-col gap-px border-y border-rule bg-rule">
          <a
            href="/api/auth/login"
            class="flex items-center justify-between gap-5 bg-canvas px-1 py-5 transition-colors duration-150 hover:bg-surface-raised focus-visible:bg-surface-raised focus-visible:outline focus-visible:outline-signal focus-visible:outline-offset-2"
          >
            <span class="flex min-w-0 flex-col gap-[5px]">
              <span class="font-sans text-[15px] font-normal text-[#ededf0]">Strava</span>
              <span
                class="overflow-hidden text-ellipsis whitespace-nowrap font-data text-[10.5px] tracking-[0.12em] text-dim uppercase"
              >
                Activiteiten · vermogen · hartslag · GPS
              </span>
            </span>

            <span
              class="shrink-0 whitespace-nowrap font-data text-[10.5px] tracking-[0.18em] text-signal uppercase"
            >
              Verbind →
            </span>
          </a>
        </div>

        <div class="mt-[26px] flex items-center gap-2.5">
          <span class="block h-[5px] w-[5px] shrink-0 bg-[#33333b]" />
          <span class="font-data text-[10.5px] tracking-[0.14em] text-dim uppercase">
            Geen bron gekoppeld · 0 activiteiten
          </span>
        </div>

        <p
          class="mt-[22px] max-w-[420px] text-pretty font-sans text-xs leading-[1.6] text-[#44444c]"
        >
          Alleen-lezen toegang tot activiteiten en vermogensdata. Geen posts, geen wijzigingen. Je
          kunt de koppeling op elk moment intrekken.
        </p>
      </section>
    </div>
  </main>
</template>
