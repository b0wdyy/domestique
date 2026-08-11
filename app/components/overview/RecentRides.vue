<script setup lang="ts">
type Ride = {
  average: string
  date: string
  duration: string
  id: string
  intensity: string
  name: string
  normalizedPower: string
  tss: number
  zones: number[]
}

defineProps<{ rides: Ride[] }>()

const zoneColors = ['#26262e', '#3a3a46', '#7a5a3c', '#c25a16', '#ff6b1a']
</script>

<template>
  <section aria-labelledby="recent-rides-title" class="pt-9">
    <div class="flex items-baseline justify-between pb-4">
      <h2
        id="recent-rides-title"
        class="font-data text-[10px] tracking-[0.26em] text-dim uppercase sm:text-[10.5px]"
      >
        Recente ritten
      </h2>
      <span class="font-data text-[10px] tracking-[0.14em] text-faint uppercase sm:text-[10.5px]"
        >Laatste 12</span
      >
    </div>

    <div class="overflow-x-auto">
      <div class="min-w-[950px]">
        <div
          class="grid grid-cols-[96px_minmax(260px,1fr)_88px_96px_88px_76px_72px_130px] border-b border-[#1c1c21] pb-2.5 font-data text-[10px] tracking-[0.18em] text-[#44444c] uppercase"
        >
          <span>Datum</span>
          <span>Rit</span>
          <span class="text-right">Duur</span>
          <span class="text-right">Gem. W</span>
          <span class="text-right">NP</span>
          <span class="text-right">IF</span>
          <span class="text-right">TSS</span>
          <span class="text-right">Verdeling</span>
        </div>

        <NuxtLink
          v-for="ride in rides"
          :key="ride.id"
          :to="`/activities/${ride.id}`"
          class="group grid grid-cols-[96px_minmax(260px,1fr)_88px_96px_88px_76px_72px_130px] items-center border-b border-[#131317] py-3 font-data text-[13px] text-[#b9b9c2] tabular-nums transition-colors hover:bg-surface-raised hover:text-white focus-visible:bg-surface-raised focus-visible:outline-none"
        >
          <span class="text-xs text-[#5f5f68]">{{ ride.date }}</span>
          <span
            class="truncate pr-6 font-sans text-[13.5px] font-normal text-[#dcdce2] transition-transform group-hover:translate-x-1"
          >
            {{ ride.name }}
          </span>
          <span class="text-right">{{ ride.duration }}</span>
          <span class="text-right">{{ ride.average }}</span>
          <span class="text-right text-[#ededf0]">{{ ride.normalizedPower }}</span>
          <span class="text-right text-[#8a8a94]">{{ ride.intensity }}</span>
          <span class="text-right text-signal">{{ ride.tss }}</span>
          <span class="flex justify-end pl-5" aria-hidden="true">
            <span class="flex h-3.5 w-[108px] gap-px">
              <span
                v-for="(zone, index) in ride.zones"
                :key="`${ride.id}-zone-${index}`"
                class="h-full"
                :style="{ backgroundColor: zoneColors[index], width: `${zone}%` }"
              />
            </span>
          </span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
