<script setup lang="ts">
function seededRandom(seed: number) {
  let value = seed

  return () => {
    value |= 0
    value = (value + 0x6d2b79f5) | 0
    let mixed = Math.imul(value ^ (value >>> 15), 1 | value)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296
  }
}

const random = seededRandom(20260808)
const baseLoad = [0, 95, 130, 78, 55, 250, 175]
const trainingStress: number[] = []

for (let index = 0; index < 260; index += 1) {
  const dayOfWeek = (index + 3) % 7
  const week = Math.floor(index / 7)
  const isRecoveryWeek = week % 4 === 3
  const progression = 0.72 + 0.42 * (index / 260)
  let load =
    (baseLoad[dayOfWeek] ?? 0) * progression * (isRecoveryWeek ? 0.52 : 1) * (0.86 + random() * 0.3)

  if (random() < 0.07) load = 0
  if (index > 254) load *= 0.7
  trainingStress.push(Math.round(load))
}

let fitness = 42
let fatigue = 44
const fullSeries = trainingStress.map((load) => {
  fitness += (load - fitness) / 42
  fatigue += (load - fatigue) / 7

  return { atl: Number(fatigue.toFixed(1)), ctl: Number(fitness.toFixed(1)) }
})

const series = fullSeries.slice(-90)
const maxLoad = Math.max(...series.map((sample) => Math.max(sample.ctl, sample.atl))) * 1.4
const x = (index: number) => (index / (series.length - 1)) * 900
const y = (value: number) => 280 - (value / maxLoad) * 250
const pathFor = (key: 'atl' | 'ctl') =>
  series
    .map(
      (sample, index) =>
        `${index === 0 ? 'M' : 'L'}${x(index).toFixed(2)} ${y(sample[key]).toFixed(2)}`,
    )
    .join(' ')

const ctlPath = pathFor('ctl')
const atlPath = pathFor('atl')
const ctlArea = `${ctlPath} L900 280 L0 280 Z`
const gridLines: number[] = []
const gridStep = maxLoad > 120 ? 40 : 20

for (let value = gridStep; value < maxLoad; value += gridStep) gridLines.push(y(value))
</script>

<template>
  <div class="disconnected-chart" aria-hidden="true">
    <svg viewBox="0 0 900 300" class="disconnected-chart__graphic">
      <line
        v-for="lineY in gridLines"
        :key="lineY"
        x1="0"
        x2="900"
        :y1="lineY"
        :y2="lineY"
        stroke="#131317"
      />
      <path :d="ctlArea" fill="#ff6b1a" opacity="0.05" />
      <path :d="atlPath" fill="none" stroke="#2a2a32" stroke-width="1" />
      <path :d="ctlPath" fill="none" stroke="#5a3a22" stroke-width="1.5" />
    </svg>

    <div class="disconnected-chart__label">
      <span>Geen data — niet verbonden</span>
    </div>
  </div>
</template>

<style scoped>
.disconnected-chart {
  position: relative;
}

.disconnected-chart__graphic {
  display: block;
  width: 100%;
  opacity: 0.4;
}

.disconnected-chart__label {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6a6a73;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 10.5px;
  letter-spacing: 0.3em;
  text-transform: uppercase;
}

@media (max-width: 767px) {
  .disconnected-chart__label {
    font-size: 9px;
    letter-spacing: 0.24em;
  }
}
</style>
