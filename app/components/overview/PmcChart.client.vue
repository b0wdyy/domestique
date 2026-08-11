<script setup lang="ts">
import { BarChart, LineChart } from 'echarts/charts'
import {
  AriaComponent,
  AxisPointerComponent,
  GridComponent,
  MarkAreaComponent,
  MarkLineComponent,
  TooltipComponent,
} from 'echarts/components'
import { graphic, use } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'

use([
  AriaComponent,
  AxisPointerComponent,
  BarChart,
  GridComponent,
  LineChart,
  MarkAreaComponent,
  MarkLineComponent,
  TooltipComponent,
  SVGRenderer,
])

type TrainingSample = {
  atl: number
  ctl: number
  date: Date
  dateKey: string
  label: string
  tsb: number
  tss: number
}

type AxisPointerEvent = {
  axesInfo?: Array<{ dataIndex?: number }>
  dataIndex?: number
}

type TooltipParam = {
  axisValue?: string
}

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

function buildMockTrainingData(): TrainingSample[] {
  const random = seededRandom(20260808)
  const baseLoad = [0, 95, 130, 78, 55, 250, 175]
  const trainingStress: number[] = []

  for (let index = 0; index < 260; index += 1) {
    const dayOfWeek = (index + 3) % 7
    const week = Math.floor(index / 7)
    const isRecoveryWeek = week % 4 === 3
    const progression = 0.72 + 0.42 * (index / 260)
    let load =
      (baseLoad[dayOfWeek] ?? 0) *
      progression *
      (isRecoveryWeek ? 0.52 : 1) *
      (0.86 + random() * 0.3)

    if (random() < 0.07) load = 0
    if (index > 254) load *= 0.7
    trainingStress.push(Math.round(load))
  }

  let fitness = 42
  let fatigue = 44
  const today = new Date(2026, 7, 8)

  return trainingStress
    .map((tss, index) => {
      const tsb = Math.round(fitness - fatigue)
      fitness += (tss - fitness) / 42
      fatigue += (tss - fatigue) / 7

      const date = new Date(today)
      date.setDate(today.getDate() - (trainingStress.length - 1 - index))

      return {
        atl: Number(fatigue.toFixed(1)),
        ctl: Number(fitness.toFixed(1)),
        date,
        dateKey: date.toISOString().slice(0, 10),
        label: date.toLocaleDateString('nl-BE', {
          day: 'numeric',
          month: 'short',
          weekday: 'short',
        }),
        tsb,
        tss,
      }
    })
    .slice(-90)
}

const samples = buildMockTrainingData()
const latestIndex = samples.length - 1
const activeIndex = ref(latestIndex)
const activeSample = computed(() => samples[activeIndex.value] ?? samples[latestIndex]!)
const dateKeys = samples.map((sample) => sample.dateKey)

function formatMonth(value: string, index: number) {
  const sample = samples[index]
  if (!sample || (index !== 0 && sample.date.getDate() !== 1)) return ''

  return sample.date.toLocaleDateString('nl-BE', { month: 'short' }).replace('.', '').toUpperCase()
}

function formatTooltip(params: unknown) {
  const values = Array.isArray(params) ? (params as TooltipParam[]) : []
  const dateKey = values[0]?.axisValue
  const index = dateKey ? dateKeys.indexOf(dateKey) : latestIndex
  const sample = samples[index >= 0 ? index : latestIndex]!
  const date = sample.label.toUpperCase()
  const tsb = `${sample.tsb > 0 ? '+' : ''}${sample.tsb}`

  return `
    <div class="pmc-tooltip">
      <div class="pmc-tooltip__date">${date}</div>
      <div class="pmc-tooltip__values">
        <span><i style="background:#ff6b1a"></i>CTL <b>${Math.round(sample.ctl)}</b></span>
        <span><i style="background:#8e8e99"></i>ATL <b>${Math.round(sample.atl)}</b></span>
        <span><i style="background:#c9c9cf"></i>TSB <b>${tsb}</b></span>
        <span><i style="background:#44444c"></i>TSS <b>${sample.tss}</b></span>
      </div>
    </div>`
}

const blockAreas = [
  [
    {
      itemStyle: { color: 'rgba(162, 112, 55, .1)' },
      label: { color: '#9a7044' },
      name: 'TEMPO',
      xAxis: samples[4]!.dateKey,
    },
    { xAxis: samples[32]!.dateKey },
  ],
  [
    {
      itemStyle: { color: 'rgba(126, 72, 62, .1)' },
      label: { color: '#8f6259' },
      name: 'DREMPEL',
      xAxis: samples[32]!.dateKey,
    },
    { xAxis: samples[60]!.dateKey },
  ],
  [
    {
      itemStyle: { color: 'rgba(68, 85, 103, .12)' },
      label: { color: '#687b8d' },
      name: 'SPECIFIEK 256',
      xAxis: samples[60]!.dateKey,
    },
    { xAxis: samples[latestIndex]!.dateKey },
  ],
]

const chartInitOptions = markRaw({ renderer: 'svg' as const })
const chartAutoresize = markRaw({ throttle: 60 })
const chartOptions = markRaw<EChartsOption>({
  animation: true,
  animationDuration: 900,
  animationDurationUpdate: 420,
  animationEasing: 'cubicOut',
  animationEasingUpdate: 'cubicOut',
  aria: {
    enabled: true,
    label: {
      description:
        'Performance management chart met fitness, vermoeidheid, vorm en dagelijkse trainingsbelasting over negentig dagen.',
    },
  },
  backgroundColor: 'transparent',
  grid: [
    { bottom: '29%', containLabel: false, left: 0, right: 46, top: 18 },
    { bottom: 24, containLabel: false, height: '17%', left: 0, right: 46 },
  ],
  tooltip: {
    appendToBody: true,
    axisPointer: {
      animation: true,
      lineStyle: { color: '#ff6b1a', opacity: 0.42, width: 1 },
      snap: true,
      type: 'line',
    },
    backgroundColor: '#101014',
    borderColor: '#2a2a32',
    borderWidth: 1,
    confine: true,
    enterable: false,
    extraCssText: 'box-shadow: 0 16px 38px rgba(0,0,0,.35); border-radius: 0;',
    formatter: formatTooltip,
    hideDelay: 60,
    padding: [11, 13],
    textStyle: { color: '#c9c9cf', fontFamily: 'IBM Plex Mono', fontSize: 10 },
    transitionDuration: 0.12,
    trigger: 'axis',
    triggerOn: 'mousemove|click',
  },
  xAxis: [
    {
      axisLabel: { show: false },
      axisLine: { show: false },
      axisPointer: { label: { show: false } },
      axisTick: { show: false },
      boundaryGap: true,
      data: dateKeys,
      gridIndex: 0,
      type: 'category',
    },
    {
      axisLabel: {
        color: '#55555e',
        fontFamily: 'IBM Plex Mono',
        fontSize: 10,
        formatter: formatMonth,
        interval: 0,
        margin: 13,
      },
      axisLine: { show: false },
      axisPointer: { label: { show: false } },
      axisTick: { show: false },
      boundaryGap: true,
      data: dateKeys,
      gridIndex: 1,
      type: 'category',
    },
  ],
  yAxis: [
    {
      axisLabel: {
        color: '#55555e',
        fontFamily: 'IBM Plex Mono',
        fontSize: 10,
        formatter: (value: number) => (value === 0 ? '' : String(value)),
        margin: 12,
      },
      axisLine: { show: false },
      axisTick: { show: false },
      gridIndex: 0,
      interval: 40,
      max: 160,
      min: 0,
      position: 'right',
      splitLine: { lineStyle: { color: '#151519', width: 1 }, show: true },
      type: 'value',
    },
    {
      axisLabel: {
        color: '#55555e',
        fontFamily: 'IBM Plex Mono',
        fontSize: 10,
        formatter: (value: number) => (value === 0 ? 'TSB 0' : ''),
        margin: 12,
      },
      axisLine: { show: false },
      axisTick: { show: false },
      gridIndex: 1,
      max: 35,
      min: -35,
      position: 'right',
      splitLine: { show: false },
      type: 'value',
    },
  ],
  series: [
    {
      animation: false,
      barMaxWidth: 7,
      barMinHeight: 1,
      data: samples.map((sample) => sample.tss),
      emphasis: { disabled: true },
      itemStyle: { color: '#22222a' },
      name: 'TSS',
      silent: true,
      type: 'bar',
      xAxisIndex: 0,
      yAxisIndex: 0,
      z: 1,
    },
    {
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { color: 'rgba(255, 107, 26, .1)', offset: 0 },
          { color: 'rgba(255, 107, 26, .008)', offset: 1 },
        ]),
      },
      data: samples.map((sample) => sample.ctl),
      emphasis: { disabled: true },
      lineStyle: {
        color: '#ff6b1a',
        shadowBlur: 5,
        shadowColor: 'rgba(255,107,26,.12)',
        width: 2,
      },
      markArea: {
        data: blockAreas,
        label: {
          fontFamily: 'IBM Plex Mono',
          fontSize: 9,
          letterSpacing: 2,
          padding: [2, 0, 0, 8],
          position: 'insideTopLeft',
        },
        silent: true,
      },
      name: 'CTL',
      showSymbol: false,
      smooth: 0.22,
      smoothMonotone: 'x',
      symbol: 'none',
      type: 'line',
      xAxisIndex: 0,
      yAxisIndex: 0,
      z: 4,
    },
    {
      data: samples.map((sample) => sample.atl),
      emphasis: { disabled: true },
      lineStyle: { color: '#7e7e8a', opacity: 0.9, width: 1 },
      name: 'ATL',
      showSymbol: false,
      smooth: 0.16,
      smoothMonotone: 'x',
      symbol: 'none',
      type: 'line',
      xAxisIndex: 0,
      yAxisIndex: 0,
      z: 3,
    },
    {
      areaStyle: {
        color: new graphic.LinearGradient(0, 0, 0, 1, [
          { color: 'rgba(233,233,236,.16)', offset: 0 },
          { color: 'rgba(255,107,26,.2)', offset: 1 },
        ]),
      },
      data: samples.map((sample) => sample.tsb),
      emphasis: { disabled: true },
      lineStyle: { color: '#c9c9cf', opacity: 0.9, width: 1 },
      markLine: {
        animation: false,
        data: [{ yAxis: 0 }],
        label: { show: false },
        lineStyle: { color: '#26262e', type: 'solid', width: 1 },
        silent: true,
        symbol: ['none', 'none'],
      },
      name: 'TSB',
      showSymbol: false,
      smooth: 0.16,
      smoothMonotone: 'x',
      symbol: 'none',
      type: 'line',
      xAxisIndex: 1,
      yAxisIndex: 1,
      z: 3,
    },
  ],
})

function updateActiveSample(event: AxisPointerEvent) {
  const index = event.dataIndex ?? event.axesInfo?.[0]?.dataIndex
  if (typeof index === 'number' && index >= 0 && index < samples.length) activeIndex.value = index
}
</script>

<template>
  <section class="pmc" aria-labelledby="pmc-title">
    <header class="pmc__header">
      <h2 id="pmc-title">Performance management · 90 dagen</h2>
      <div class="pmc__readout" aria-live="polite">
        <span class="pmc__date">{{ activeSample.label }}</span>
        <span class="pmc__ctl">CTL {{ Math.round(activeSample.ctl) }}</span>
        <span class="pmc__atl">ATL {{ Math.round(activeSample.atl) }}</span>
        <span class="pmc__tsb"
          >TSB {{ activeSample.tsb > 0 ? '+' : '' }}{{ activeSample.tsb }}</span
        >
        <span class="pmc__tss">TSS {{ activeSample.tss }}</span>
      </div>
    </header>

    <div class="pmc__scroller">
      <VChart
        class="pmc__chart"
        :init-options="chartInitOptions"
        :option="chartOptions"
        :autoresize="chartAutoresize"
        manual-update
        @globalout="activeIndex = latestIndex"
        @update-axis-pointer="updateActiveSample"
      />
    </div>
  </section>
</template>

<style scoped>
.pmc {
  padding-bottom: 8px;
}

.pmc__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px 32px;
  padding-bottom: 10px;
}

.pmc__header h2,
.pmc__readout {
  margin: 0;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 10.5px;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
}

.pmc__header h2 {
  color: #55555e;
  letter-spacing: 0.26em;
  text-transform: uppercase;
}

.pmc__readout {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 26px;
}

.pmc__date,
.pmc__tss {
  color: #55555e;
  text-transform: uppercase;
}

.pmc__ctl {
  color: #ff6b1a;
}

.pmc__atl {
  color: #8e8e99;
}

.pmc__tsb {
  color: #c9c9cf;
}

.pmc__scroller {
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
}

.pmc__chart {
  width: 100%;
  min-width: 880px;
  height: 370px;
}

:global(.pmc-tooltip__date) {
  margin-bottom: 8px;
  color: #6a6a73;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 9px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

:global(.pmc-tooltip__values) {
  display: grid;
  grid-template-columns: repeat(4, auto);
  gap: 12px;
}

:global(.pmc-tooltip__values span) {
  display: flex;
  align-items: center;
  gap: 5px;
  color: #6a6a73;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 10px;
}

:global(.pmc-tooltip__values i) {
  width: 4px;
  height: 4px;
}

:global(.pmc-tooltip__values b) {
  color: #ededf0;
  font-weight: 500;
}

@media (max-width: 760px) {
  .pmc__header {
    align-items: flex-start;
    flex-direction: column;
  }

  .pmc__header h2,
  .pmc__readout {
    font-size: 10px;
  }

  .pmc__readout {
    gap: 10px 16px;
  }
}
</style>
