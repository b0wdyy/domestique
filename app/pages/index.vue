<script setup lang="ts">
useSeoMeta({
  description: 'Overzicht van vorm, trainingsbelasting en recente fietsritten.',
  title: 'Overzicht · Domestique',
})

const metrics = [
  { label: 'FTP', sub: 'laatste 30 dagen', trend: '+9 W', unit: 'W', value: '312' },
  { label: 'Vermogen / gewicht', sub: '70,8 kg', trend: '+0.13', unit: 'W/kg', value: '4.41' },
  { label: 'TSS deze week', sub: 'vs. 4-weeks gem.', trend: '+8%', unit: 'tss', value: '757' },
  { label: 'Uren deze week', sub: 'doel 14:00', trend: '+1:15', unit: 'u', value: '13:40' },
]

const rides = [
  {
    average: '168 W',
    date: 'vr 7 aug',
    duration: '1:15',
    id: 'herstelrit-jaagpad',
    intensity: '0.58',
    name: 'Herstelrit — jaagpad',
    normalizedPower: '181 W',
    tss: 42,
    zones: [20, 18, 28, 19, 15],
  },
  {
    average: '235 W',
    date: 'do 6 aug',
    duration: '2:06',
    id: 'sweet-spot-3x20',
    intensity: '0.81',
    name: 'Sweet spot 3 × 20 min',
    normalizedPower: '253 W',
    tss: 138,
    zones: [12, 26, 35, 15, 12],
  },
  {
    average: '216 W',
    date: 'wo 5 aug',
    duration: '5:24',
    id: 'lange-duurrit-veluwezoom',
    intensity: '0.74',
    name: 'Lange duurrit — Veluwezoom',
    normalizedPower: '231 W',
    tss: 292,
    zones: [8, 36, 32, 17, 7],
  },
  {
    average: '220 W',
    date: 'di 4 aug',
    duration: '2:45',
    id: 'endurance-30-30',
    intensity: '0.76',
    name: 'Endurance + 6 × 30/30',
    normalizedPower: '238 W',
    tss: 152,
    zones: [16, 25, 27, 18, 14],
  },
  {
    average: '248 W',
    date: 'ma 3 aug',
    duration: '2:18',
    id: 'drempel-2x25',
    intensity: '0.85',
    name: 'Drempel 2 × 25 min',
    normalizedPower: '266 W',
    tss: 161,
    zones: [10, 18, 28, 28, 16],
  },
  {
    average: '226 W',
    date: 'za 1 aug',
    duration: '3:36',
    id: 'koppelrit-zondag',
    intensity: '0.78',
    name: 'Koppelrit zondag',
    normalizedPower: '244 W',
    tss: 208,
    zones: [13, 29, 31, 18, 9],
  },
]
</script>

<template>
  <main class="dashboard-enter mx-auto max-w-[1560px] px-5 pb-20 sm:px-8 xl:px-12">
    <section class="grid gap-8 py-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:py-11">
      <div class="flex flex-col gap-2">
        <span class="font-data text-[10px] tracking-[0.26em] text-dim uppercase sm:text-[10.5px]"
          >Vorm · TSB</span
        >
        <div class="flex flex-wrap items-end gap-x-5 gap-y-4">
          <strong
            class="font-data text-[clamp(5.5rem,9vw,8.25rem)] leading-[0.86] font-light tracking-[-0.04em] text-ink-strong [text-shadow:0_0_40px_rgba(255,255,255,.16)]"
          >
            +1
          </strong>
          <div class="flex max-w-[310px] flex-col gap-2 pb-2 sm:pb-3.5">
            <span class="text-[15px] font-normal text-ink-soft">Fris</span>
            <p class="m-0 text-[13px] leading-5 text-muted">
              Taper werkt. Vorm loopt op richting het event; houd de intensiteit vast, laat het
              volume zakken.
            </p>
          </div>
        </div>
      </div>

      <dl class="grid grid-cols-3 border-t border-rule pt-5 lg:border-t-0 lg:pt-0">
        <div
          class="flex min-w-[118px] flex-col gap-1.5 border-l border-rule px-4 sm:min-w-[168px] sm:px-7"
        >
          <dt class="font-data text-[9px] tracking-[0.22em] text-dim uppercase sm:text-[10px]">
            Fitness · CTL
          </dt>
          <dd
            class="m-0 font-data text-[clamp(1.6rem,3vw,2rem)] font-light text-[#ededf0] tabular-nums"
          >
            96
          </dd>
          <span class="font-data text-[10px] text-signal sm:text-[11px]">+2.0 / 7d</span>
        </div>
        <div
          class="flex min-w-[118px] flex-col gap-1.5 border-l border-rule px-4 sm:min-w-[210px] sm:px-7"
        >
          <dt class="font-data text-[9px] tracking-[0.22em] text-dim uppercase sm:text-[10px]">
            Vermoeidheid · ATL
          </dt>
          <dd
            class="m-0 font-data text-[clamp(1.6rem,3vw,2rem)] font-light text-[#ededf0] tabular-nums"
          >
            90
          </dd>
          <span class="font-data text-[10px] text-muted sm:text-[11px]">piek 7d: 115</span>
        </div>
        <div
          class="flex min-w-[100px] flex-col gap-1.5 border-l border-rule pl-4 sm:min-w-[150px] sm:pl-7"
        >
          <dt class="font-data text-[9px] tracking-[0.22em] text-dim uppercase sm:text-[10px]">
            Tot event
          </dt>
          <dd
            class="m-0 font-data text-[clamp(1.6rem,3vw,2rem)] font-light text-[#ededf0] tabular-nums"
          >
            42
          </dd>
          <span class="font-data text-[10px] text-muted sm:text-[11px]">dagen · 256 km</span>
        </div>
      </dl>
    </section>

    <OverviewPmcChart />
    <OverviewMetricGrid :metrics="metrics" class="mt-5 sm:mt-8" />
    <OverviewRecentRides :rides="rides" />
  </main>
</template>
