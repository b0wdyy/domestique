<script setup lang="ts">
definePageMeta({ layout: false })

useSeoMeta({
  description: 'Verbind Strava om je trainingsdata in Domestique te laden.',
  title: 'Verbind Strava · Domestique',
})

const connecting = ref(false)

async function connectToStrava() {
  if (connecting.value) return

  connecting.value = true
  await new Promise((resolve) => setTimeout(resolve, 650))
  await navigateTo('/')
}
</script>

<template>
  <main class="connect-shell">
    <div class="connect-grid">
      <SharedDisconnectedChart class="connect-chart" />

      <section class="connect-panel" aria-labelledby="connect-title">
        <span class="connect-kicker">Niet verbonden</span>
        <h1 id="connect-title" class="connect-title">
          Verbind je Strava-account om je trainingsdata te laden.
        </h1>
        <p class="connect-copy">
          Dit dashboard rekent zelf niets uit zonder bron: CTL, ATL, vorm en TSS worden berekend uit
          je Strava-activiteiten met vermogensdata.
        </p>

        <div class="provider-list">
          <button
            type="button"
            class="provider-row"
            :disabled="connecting"
            @click="connectToStrava"
          >
            <span class="provider-info">
              <span class="provider-name">Strava</span>
              <span class="provider-scope"> Activiteiten · vermogen · hartslag · GPS </span>
            </span>
            <span class="provider-action">
              {{ connecting ? 'Verbinden…' : 'Verbind →' }}
            </span>
          </button>
        </div>

        <div class="connection-status">
          <span class="status-dot" />
          <span class="status-copy"> Geen bron gekoppeld · 0 activiteiten </span>
        </div>

        <p class="privacy-copy">
          Alleen-lezen toegang tot activiteiten en vermogensdata. Geen posts, geen wijzigingen. Je
          kunt de koppeling op elk moment intrekken.
        </p>
      </section>
    </div>
  </main>
</template>

<style scoped>
.connect-shell {
  display: flex;
  min-width: 1320px;
  min-height: 100vh;
  align-items: center;
  justify-content: center;
  background: #0a0a0c;
  color: #e9e9ec;
  padding: 0 48px;
}

.connect-grid {
  display: grid;
  width: 100%;
  max-width: 1560px;
  grid-template-columns: minmax(0, 1fr) 520px;
  align-items: center;
  gap: 120px;
}

.connect-panel {
  display: flex;
  flex-direction: column;
}

.connect-kicker {
  color: #ff6b1a;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.connect-title {
  max-width: 520px;
  margin: 18px 0 0;
  color: #f2f2f5;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 38px;
  font-weight: 300;
  letter-spacing: -0.02em;
  line-height: 1.15;
  text-wrap: pretty;
}

.connect-copy {
  max-width: 420px;
  margin: 16px 0 0;
  color: #6a6a73;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 14px;
  line-height: 1.65;
  text-wrap: pretty;
}

.provider-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin-top: 38px;
  border-top: 1px solid #18181c;
  border-bottom: 1px solid #18181c;
  background: #18181c;
}

.provider-row {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin: 0;
  padding: 20px 4px;
  border: 0;
  background: #0a0a0c;
  color: inherit;
  cursor: pointer;
  font: inherit;
  text-align: left;
  transition: background-color 160ms ease;
}

.provider-row:hover,
.provider-row:focus-visible {
  background: #101014;
}

.provider-row:focus-visible {
  outline: 1px solid #ff6b1a;
  outline-offset: 2px;
}

.provider-row:disabled {
  cursor: wait;
}

.provider-info {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.provider-name {
  color: #ededf0;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 15px;
  font-weight: 400;
}

.provider-scope {
  overflow: hidden;
  color: #55555e;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}

.provider-action {
  flex-shrink: 0;
  color: #ff6b1a;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 10.5px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  white-space: nowrap;
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 26px;
}

.status-dot {
  display: block;
  width: 5px;
  height: 5px;
  flex: 0 0 auto;
  background: #33333b;
}

.status-copy {
  color: #55555e;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 10.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.privacy-copy {
  max-width: 420px;
  margin: 22px 0 0;
  color: #44444c;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 12px;
  line-height: 1.6;
  text-wrap: pretty;
}

@media (max-width: 767px) {
  .connect-shell {
    min-width: 0;
    align-items: flex-start;
    padding: 48px 20px;
  }

  .connect-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 48px;
  }

  .connect-panel {
    order: 1;
  }

  .connect-chart {
    order: 2;
  }

  .connect-title {
    font-size: 32px;
  }
}
</style>
